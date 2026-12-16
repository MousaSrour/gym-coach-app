-- Clients must be 18 or older: the app has no way to collect the written consent
-- of a parent. Only the age limit of save_my_details changes.

create or replace function public.save_my_details(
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
  if p_birth_date > v_today - interval '18 years' then
    raise exception 'adults_only' using errcode = 'P0001';
  end if;
  if p_birth_date < v_today - interval '100 years' then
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
