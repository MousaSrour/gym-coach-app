-- Core tables. Access rules live in the next migration; every table is locked
-- down here (RLS on, no grants) so nothing is ever exposed in between.

create schema if not exists private;
revoke all on schema private from public;

create type public.user_role as enum ('coach', 'client');

create type public.muscle_group as enum (
  'chest', 'back', 'shoulders', 'biceps', 'triceps',
  'legs', 'glutes', 'core', 'cardio', 'full_body', 'other'
);

-- People --------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.user_role not null,
  full_name   text not null check (char_length(full_name) between 1 and 80),
  coach_id    uuid references public.profiles (id) on delete restrict,
  is_active   boolean not null default true,
  locale      text not null default 'he' check (locale in ('he', 'en', 'ar')),
  created_at  timestamptz not null default now(),
  constraint profiles_coach_matches_role check (
    (role = 'coach' and coach_id is null) or
    (role = 'client' and coach_id is not null)
  ),
  -- Target of the composite foreign key on plan_days.
  unique (id, coach_id)
);
create index profiles_coach_id_idx on public.profiles (coach_id);

-- Emails allowed to become a coach. Not reachable through the API.
create table private.coach_allowlist (
  email      text primary key check (email = lower(email)),
  full_name  text not null check (char_length(full_name) between 1 and 80)
);

create table public.invites (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- A random v4 UUID without dashes: 122 bits of randomness.
  code         text not null unique default replace(gen_random_uuid()::text, '-', ''),
  client_name  text not null check (char_length(client_name) between 1 and 80),
  used_by      uuid references public.profiles (id) on delete set null,
  -- Validity is judged by used_at, so deleting a client never revives an invite.
  used_at      timestamptz,
  expires_at   timestamptz not null default now() + interval '7 days',
  created_at   timestamptz not null default now()
);
create index invites_coach_id_idx on public.invites (coach_id);

-- Exercise library ----------------------------------------------------------

create table public.exercises (
  id            uuid primary key default gen_random_uuid(),
  coach_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name_he       text not null check (char_length(name_he) between 1 and 120),
  name_en       text check (char_length(name_en) between 1 and 120),
  muscle_group  public.muscle_group not null default 'other',
  description   text not null default '' check (char_length(description) <= 4000),
  video_url     text check (video_url ~* '^https?://' and char_length(video_url) <= 500),
  -- Exercises that are used in a plan are archived instead of deleted.
  archived_at   timestamptz,
  created_at    timestamptz not null default now()
);
create index exercises_coach_id_idx on public.exercises (coach_id);

-- Plans ---------------------------------------------------------------------

create table public.plan_days (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null default auth.uid(),
  client_id    uuid not null,
  day_of_week  smallint not null check (day_of_week between 0 and 6), -- 0 = Sunday
  title        text not null default '' check (char_length(title) <= 120),
  notes        text not null default '' check (char_length(notes) <= 2000),
  created_at   timestamptz not null default now(),
  unique (client_id, day_of_week),
  -- The plan's coach must be that client's coach.
  foreign key (client_id, coach_id) references public.profiles (id, coach_id) on delete cascade
);
create index plan_days_coach_id_idx on public.plan_days (coach_id);

create table public.plan_exercises (
  id                uuid primary key default gen_random_uuid(),
  plan_day_id       uuid not null references public.plan_days (id) on delete cascade,
  exercise_id       uuid not null references public.exercises (id) on delete restrict,
  position          integer not null check (position >= 0),
  sets              smallint not null check (sets between 1 and 20),
  reps_min          smallint check (reps_min between 1 and 999),
  reps_max          smallint check (reps_max between 1 and 999),
  duration_seconds  integer check (duration_seconds between 1 and 7200),
  weight_kg         numeric(6, 2) check (weight_kg >= 0),
  rest_seconds      integer not null default 90 check (rest_seconds between 0 and 3600),
  notes             text not null default '' check (char_length(notes) <= 2000),
  -- Either timed or counted: "8" is reps_min only, "8-12" uses both.
  constraint plan_exercises_reps_or_duration check (
    case
      when duration_seconds is not null then reps_min is null and reps_max is null
      else reps_min is not null and (reps_max is null or reps_max > reps_min)
    end
  ),
  -- Deferrable so a single UPDATE can swap positions.
  unique (plan_day_id, position) deferrable initially immediate
);
create index plan_exercises_exercise_id_idx on public.plan_exercises (exercise_id);

-- Logs ----------------------------------------------------------------------

create table public.workout_logs (
  id                        uuid primary key default gen_random_uuid(),
  client_id                 uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  plan_exercise_id          uuid references public.plan_exercises (id) on delete set null,
  exercise_id               uuid references public.exercises (id) on delete set null,
  performed_on              date not null,
  set_number                smallint not null check (set_number between 1 and 20),
  reps_done                 smallint check (reps_done between 0 and 999),
  duration_done             integer check (duration_done between 0 and 7200),
  weight_done               numeric(6, 2) check (weight_done >= 0),
  completed_at              timestamptz not null default now(),
  -- Snapshot of the plan when the set was logged (filled by a trigger), so
  -- history survives later plan edits.
  day_title                 text not null,
  exercise_name_he          text not null,
  exercise_name_en          text,
  planned_sets              smallint not null,
  planned_reps_min          smallint,
  planned_reps_max          smallint,
  planned_duration_seconds  integer,
  planned_weight_kg         numeric(6, 2),
  unique (client_id, plan_exercise_id, performed_on, set_number)
);
create index workout_logs_client_date_idx on public.workout_logs (client_id, performed_on desc);
create index workout_logs_plan_exercise_id_idx on public.workout_logs (plan_exercise_id);
create index workout_logs_exercise_id_idx on public.workout_logs (exercise_id);

-- Lock everything -----------------------------------------------------------

alter table public.profiles         enable row level security;
alter table public.invites          enable row level security;
alter table public.exercises        enable row level security;
alter table public.plan_days        enable row level security;
alter table public.plan_exercises   enable row level security;
alter table public.workout_logs     enable row level security;
alter table private.coach_allowlist enable row level security;

revoke all on
  public.profiles, public.invites, public.exercises,
  public.plan_days, public.plan_exercises, public.workout_logs
from anon, authenticated;
