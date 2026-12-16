-- The client declares that the answers are true and complete. Every acceptance
-- is kept, together with a copy of the answers it was about, so it stays clear
-- what was declared after the answers change. It is removed with the account.

create table public.client_declarations (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references public.profiles (id) on delete cascade,
  -- Which text was accepted. The texts are in the translations of the app.
  version      text not null check (char_length(version) between 1 and 40),
  language     text not null check (language in ('he', 'en', 'ar')),
  answers      jsonb not null,
  accepted_at  timestamptz not null default now()
);
create index client_declarations_client_id_idx
  on public.client_declarations (client_id, accepted_at desc);

alter table public.client_declarations enable row level security;
revoke all on public.client_declarations from anon, authenticated;

-- The copy of the answers may hold health details that the client has changed
-- since, so it is left out: the API never returns it.
grant select (id, client_id, version, language, accepted_at)
  on public.client_declarations to authenticated;

create policy "client reads own declarations" on public.client_declarations
  for select to authenticated
  using (client_id = (select auth.uid()) and (select private.is_active_client()));

create policy "coach reads own clients' declarations" on public.client_declarations
  for select to authenticated
  using ((select private.is_coach()) and private.is_my_client(client_id));

-- Replaces the version without a declaration: answers can't be saved without it.
drop function public.save_my_details(
  date, smallint, numeric, public.training_goal, public.training_experience, smallint,
  public.training_place, text, text, text, text, text, text, boolean
);

create function public.save_my_details(
  p_birth_date            date,
  p_height_cm             smallint,
  p_weight_kg             numeric,
  p_goal                  public.training_goal,
  p_experience            public.training_experience,
  p_days_per_week         smallint,
  p_place                 public.training_place,
  p_home_equipment        text,
  p_injuries              text,
  p_conditions            text,
  p_disabilities          text,
  p_allergies             text,
  p_other_notes           text,
  p_health_consent        boolean,
  p_declaration_accepted  boolean,
  p_declaration_version   text,
  p_declaration_language  text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_today    date := private.today();
  v_details  public.client_details;
begin
  if not private.is_active_client() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_health_consent is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if p_declaration_accepted is not true then
    raise exception 'declaration_required' using errcode = 'P0001';
  end if;
  -- Catches typing mistakes, such as the current year.
  if p_birth_date not between v_today - interval '100 years' and v_today - interval '10 years' then
    raise exception 'invalid_birth_date' using errcode = '22023';
  end if;

  insert into public.client_details as d (
    client_id, birth_date, height_cm, goal, experience, days_per_week, place,
    home_equipment, injuries, conditions, disabilities, allergies, other_notes
  )
  values (
    auth.uid(), p_birth_date, p_height_cm, p_goal, p_experience, p_days_per_week, p_place,
    btrim(p_home_equipment), btrim(p_injuries), btrim(p_conditions), btrim(p_disabilities),
    btrim(p_allergies), btrim(p_other_notes)
  )
  on conflict (client_id) do update
  set birth_date = excluded.birth_date,
      height_cm = excluded.height_cm,
      goal = excluded.goal,
      experience = excluded.experience,
      days_per_week = excluded.days_per_week,
      place = excluded.place,
      home_equipment = excluded.home_equipment,
      injuries = excluded.injuries,
      conditions = excluded.conditions,
      disabilities = excluded.disabilities,
      allergies = excluded.allergies,
      other_notes = excluded.other_notes,
      updated_at = now()
  returning * into v_details;

  -- Changing another answer must not look like a new measurement. A missing
  -- weight goes on to the insert, which refuses it.
  if p_weight_kg is null or p_weight_kg is distinct from (
    select w.weight_kg from public.client_weights w
    where w.client_id = auth.uid()
    order by w.measured_on desc limit 1
  ) then
    insert into public.client_weights (client_id, measured_on, weight_kg)
    values (auth.uid(), v_today, p_weight_kg)
    on conflict (client_id, measured_on) do update set weight_kg = excluded.weight_kg;
  end if;

  insert into public.client_declarations (client_id, version, language, answers)
  values (
    auth.uid(), p_declaration_version, p_declaration_language,
    (to_jsonb(v_details) - 'client_id') || jsonb_build_object('weight_kg', p_weight_kg)
  );
end;
$$;

revoke execute on function public.save_my_details(
  date, smallint, numeric, public.training_goal, public.training_experience, smallint,
  public.training_place, text, text, text, text, text, text, boolean, boolean, text, text
) from public, anon, authenticated;
grant execute on function public.save_my_details(
  date, smallint, numeric, public.training_goal, public.training_experience, smallint,
  public.training_place, text, text, text, text, text, text, boolean, boolean, text, text
) to authenticated;
