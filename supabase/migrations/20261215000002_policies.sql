-- Row Level Security.
--
-- Policies that need to look at another table go through the helpers below.
-- They are SECURITY DEFINER so they skip that table's own policies, which
-- would otherwise lead to infinite policy recursion. They live in the
-- `private` schema, which the API does not expose.

create function private.is_coach() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'coach' and is_active
  );
$$;

create function private.is_active_client() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'client' and is_active
  );
$$;

create function private.is_my_client(p_client_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = p_client_id and coach_id = auth.uid()
  );
$$;

create function private.owns_exercise(p_exercise_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.exercises
    where id = p_exercise_id and coach_id = auth.uid()
  );
$$;

create function private.coaches_plan_day(p_plan_day_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.plan_days
    where id = p_plan_day_id and coach_id = auth.uid()
  );
$$;

create function private.is_my_plan_day(p_plan_day_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.plan_days
    where id = p_plan_day_id and client_id = auth.uid()
  );
$$;

create function private.is_in_my_plan(p_exercise_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.plan_exercises pe
    join public.plan_days pd on pd.id = pe.plan_day_id
    where pe.exercise_id = p_exercise_id and pd.client_id = auth.uid()
  );
$$;

create function private.today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Jerusalem')::date;
$$;

-- Clients may log today and correct the previous 7 days.
create function private.is_loggable_date(p_date date) returns boolean
language sql stable set search_path = '' as $$
  select p_date between private.today() - 7 and private.today();
$$;

-- The plan exercise is the caller's own and belongs to that date's weekday.
create function private.is_my_exercise_on(p_plan_exercise_id uuid, p_date date) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.plan_exercises pe
    join public.plan_days pd on pd.id = pe.plan_day_id
    where pe.id = p_plan_exercise_id
      and pd.client_id = auth.uid()
      and pd.day_of_week = extract(dow from p_date)
  );
$$;

revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- profiles: rows are created only by the signup trigger ---------------------

grant select on public.profiles to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "coach reads own clients" on public.profiles
  for select to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_coach()));

create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- invites: code, expiry and usage can only be set by the database -----------

grant select, delete on public.invites to authenticated;
grant insert (client_name) on public.invites to authenticated;

create policy "coach manages own invites" on public.invites
  for all to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_coach()))
  with check (coach_id = (select auth.uid()) and (select private.is_coach()));

-- exercises -----------------------------------------------------------------

grant select, delete on public.exercises to authenticated;
grant insert (name_he, name_en, muscle_group, description, video_url),
      update (name_he, name_en, muscle_group, description, video_url, archived_at)
  on public.exercises to authenticated;

create policy "coach manages own exercises" on public.exercises
  for all to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_coach()))
  with check (coach_id = (select auth.uid()) and (select private.is_coach()));

create policy "client reads exercises in own plan" on public.exercises
  for select to authenticated
  using ((select private.is_active_client()) and private.is_in_my_plan(id));

-- plan_days -----------------------------------------------------------------

grant select, delete on public.plan_days to authenticated;
grant insert (client_id, day_of_week, title, notes),
      update (title, notes)
  on public.plan_days to authenticated;

create policy "coach manages own clients' days" on public.plan_days
  for all to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_coach()))
  with check (
    coach_id = (select auth.uid())
    and (select private.is_coach())
    and private.is_my_client(client_id)
  );

create policy "client reads own days" on public.plan_days
  for select to authenticated
  using (client_id = (select auth.uid()) and (select private.is_active_client()));

-- plan_exercises ------------------------------------------------------------

grant select, delete on public.plan_exercises to authenticated;
grant insert (
        plan_day_id, exercise_id, position, sets, reps_min, reps_max,
        duration_seconds, weight_kg, rest_seconds, notes
      ),
      update (
        exercise_id, position, sets, reps_min, reps_max,
        duration_seconds, weight_kg, rest_seconds, notes
      )
  on public.plan_exercises to authenticated;

create policy "coach manages own plan exercises" on public.plan_exercises
  for all to authenticated
  using ((select private.is_coach()) and private.coaches_plan_day(plan_day_id))
  with check (
    (select private.is_coach())
    and private.coaches_plan_day(plan_day_id)
    and private.owns_exercise(exercise_id)
  );

create policy "client reads own plan exercises" on public.plan_exercises
  for select to authenticated
  using ((select private.is_active_client()) and private.is_my_plan_day(plan_day_id));

-- workout_logs --------------------------------------------------------------

grant select, delete on public.workout_logs to authenticated;
grant insert (
        plan_exercise_id, performed_on, set_number, reps_done, duration_done, weight_done
      ),
      update (reps_done, duration_done, weight_done)
  on public.workout_logs to authenticated;

create policy "client reads own logs" on public.workout_logs
  for select to authenticated
  using (client_id = (select auth.uid()) and (select private.is_active_client()));

create policy "coach reads own clients' logs" on public.workout_logs
  for select to authenticated
  using ((select private.is_coach()) and private.is_my_client(client_id));

create policy "client adds own recent logs" on public.workout_logs
  for insert to authenticated
  with check (
    client_id = (select auth.uid())
    and (select private.is_active_client())
    and private.is_loggable_date(performed_on)
    and private.is_my_exercise_on(plan_exercise_id, performed_on)
  );

create policy "client edits own recent logs" on public.workout_logs
  for update to authenticated
  using (
    client_id = (select auth.uid())
    and (select private.is_active_client())
    and private.is_loggable_date(performed_on)
  )
  with check (client_id = (select auth.uid()));

create policy "client removes own recent logs" on public.workout_logs
  for delete to authenticated
  using (
    client_id = (select auth.uid())
    and (select private.is_active_client())
    and private.is_loggable_date(performed_on)
  );
