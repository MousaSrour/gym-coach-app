-- What a client tells their coach at the first sign-in. The answers include
-- health details, so only the client and their current coach can read them.
-- Admins only see whether the questions were answered.

create type public.training_goal as enum (
  'lose_weight', 'build_muscle', 'get_stronger', 'get_fitter', 'other'
);
create type public.training_experience as enum ('none', 'under_a_year', 'over_a_year');
create type public.training_place as enum ('gym', 'home', 'both');

-- A row exists only once every question is answered, so an empty health answer
-- means that the client said "none".
create table public.client_details (
  client_id          uuid primary key references public.profiles (id) on delete cascade,
  birth_date         date not null check (birth_date > '1900-01-01'),
  height_cm          smallint not null check (height_cm between 80 and 250),
  goal               public.training_goal not null,
  experience         public.training_experience not null,
  days_per_week      smallint not null check (days_per_week between 1 and 7),
  place              public.training_place not null,
  home_equipment     text not null default '' check (char_length(home_equipment) <= 500),
  injuries           text not null default '' check (char_length(injuries) <= 1000),
  conditions         text not null default '' check (char_length(conditions) <= 1000),
  disabilities       text not null default '' check (char_length(disabilities) <= 1000),
  allergies          text not null default '' check (char_length(allergies) <= 1000),
  other_notes        text not null default '' check (char_length(other_notes) <= 1000),
  health_consent_at  timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- One weight per day, so that progress can be shown later.
create table public.client_weights (
  client_id    uuid not null references public.profiles (id) on delete cascade,
  measured_on  date not null,
  weight_kg    numeric(4, 1) not null check (weight_kg between 25 and 350),
  primary key (client_id, measured_on)
);

alter table public.client_details enable row level security;
alter table public.client_weights enable row level security;
revoke all on public.client_details, public.client_weights from anon, authenticated;

-- Read only: answers are saved through the function below.
grant select on public.client_details, public.client_weights to authenticated;

create policy "client reads own details" on public.client_details
  for select to authenticated
  using (client_id = (select auth.uid()) and (select private.is_active_client()));

create policy "coach reads own clients' details" on public.client_details
  for select to authenticated
  using ((select private.is_coach()) and private.is_my_client(client_id));

create policy "client reads own weights" on public.client_weights
  for select to authenticated
  using (client_id = (select auth.uid()) and (select private.is_active_client()));

create policy "coach reads own clients' weights" on public.client_weights
  for select to authenticated
  using ((select private.is_coach()) and private.is_my_client(client_id));

-- Saves all answers at once, the first time and after every change.
create function public.save_my_details(
  p_birth_date      date,
  p_height_cm       smallint,
  p_weight_kg       numeric,
  p_goal            public.training_goal,
  p_experience      public.training_experience,
  p_days_per_week   smallint,
  p_place           public.training_place,
  p_home_equipment  text,
  p_injuries        text,
  p_conditions      text,
  p_disabilities    text,
  p_allergies       text,
  p_other_notes     text,
  p_health_consent  boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_today date := private.today();
begin
  if not private.is_active_client() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_health_consent is not true then
    raise exception 'consent_required' using errcode = 'P0001';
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
      updated_at = now();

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
end;
$$;

-- The same summary as before, plus whether the questions were answered.
drop function public.admin_people();
create function public.admin_people()
returns table (
  id                uuid,
  role              public.user_role,
  full_name         text,
  email             text,
  coach_id          uuid,
  is_active         boolean,
  created_at        timestamptz,
  training_days     integer, -- weekdays with at least one planned exercise
  last_workout_on   date,
  workouts_in_week  integer, -- days with a ticked set, in the last 7 days
  has_details       boolean  -- answered the questions; never what the answers are
)
language sql stable security definer set search_path = '' as $$
  select
    p.id, p.role, p.full_name, u.email::text, p.coach_id, p.is_active, p.created_at,
    (
      select count(*)::integer from public.plan_days pd
      where pd.client_id = p.id
        and exists (select 1 from public.plan_exercises pe where pe.plan_day_id = pd.id)
    ),
    (select max(l.performed_on) from public.workout_logs l where l.client_id = p.id),
    (
      select count(distinct l.performed_on)::integer from public.workout_logs l
      where l.client_id = p.id and l.performed_on > private.today() - 7
    ),
    exists (select 1 from public.client_details d where d.client_id = p.id)
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.role <> 'admin' and (select private.is_admin())
  order by p.full_name;
$$;

revoke execute on function
  public.save_my_details(
    date, smallint, numeric, public.training_goal, public.training_experience, smallint,
    public.training_place, text, text, text, text, text, text, boolean
  ),
  public.admin_people()
from public, anon, authenticated;
grant execute on function
  public.save_my_details(
    date, smallint, numeric, public.training_goal, public.training_experience, smallint,
    public.training_place, text, text, text, text, text, text, boolean
  ),
  public.admin_people()
to authenticated;
