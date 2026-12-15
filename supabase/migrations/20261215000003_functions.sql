-- Signup --------------------------------------------------------------------
-- Runs inside the transaction that creates the auth user, so raising an error
-- cancels the signup. Nobody can get an account without an invite.

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_coach_name text;
  v_invite     public.invites;
begin
  delete from private.coach_allowlist
  where email = lower(new.email)
  returning full_name into v_coach_name;

  if found then
    insert into public.profiles (id, role, full_name)
    values (new.id, 'coach', v_coach_name);
    return new;
  end if;

  -- The row lock stops two simultaneous signups from sharing one code.
  select i.* into v_invite
  from public.invites i
  join public.profiles c on c.id = i.coach_id and c.is_active
  where i.code = new.raw_user_meta_data ->> 'invite_code'
    and i.used_at is null
    and i.expires_at > now()
  for update of i;

  if not found then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;

  insert into public.profiles (id, role, full_name, coach_id, locale)
  values (
    new.id,
    'client',
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 80), ''),
      v_invite.client_name
    ),
    v_invite.coach_id,
    case
      when new.raw_user_meta_data ->> 'locale' in ('he', 'en', 'ar')
        then new.raw_user_meta_data ->> 'locale'
      else 'he'
    end
  );

  update public.invites set used_by = new.id, used_at = now() where id = v_invite.id;
  return new;
end;
$$;
revoke execute on function private.handle_new_user() from public, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Log snapshot --------------------------------------------------------------

create function private.snapshot_log() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select pe.exercise_id, pd.title, e.name_he, e.name_en,
         pe.sets, pe.reps_min, pe.reps_max, pe.duration_seconds, pe.weight_kg
  into new.exercise_id, new.day_title, new.exercise_name_he, new.exercise_name_en,
       new.planned_sets, new.planned_reps_min, new.planned_reps_max,
       new.planned_duration_seconds, new.planned_weight_kg
  from public.plan_exercises pe
  join public.plan_days pd on pd.id = pe.plan_day_id
  join public.exercises e on e.id = pe.exercise_id
  where pe.id = new.plan_exercise_id;

  -- Same error for "missing" and "not yours", so ids cannot be probed.
  if not found then
    raise exception 'new row violates row-level security policy for table "workout_logs"'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke execute on function private.snapshot_log() from public, authenticated;

create trigger workout_logs_snapshot
  before insert on public.workout_logs
  for each row execute function private.snapshot_log();

-- API functions (RPC) -------------------------------------------------------

-- Lets the signup page greet the client before they have an account.
-- Returns no row for an unknown, used or expired code.
create function public.check_invite(p_code text)
returns table (coach_name text, client_name text)
language sql stable security definer set search_path = '' as $$
  select c.full_name, i.client_name
  from public.invites i
  join public.profiles c on c.id = i.coach_id and c.is_active
  where i.code = p_code and i.used_at is null and i.expires_at > now();
$$;

-- Called by the keep-alive workflow so the free project is not paused.
create function public.ping() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.profiles) >= 0;
$$;

create function public.set_client_active(p_client_id uuid, p_is_active boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_coach() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.profiles set is_active = p_is_active
  where id = p_client_id and coach_id = auth.uid();
  if not found then
    raise exception 'client_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- The functions below are SECURITY INVOKER: the caller's RLS policies apply.

create function public.reorder_plan_exercises(p_plan_day_id uuid, p_ids uuid[])
returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not private.is_coach() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if (select array_agg(id order by id)
      from public.plan_exercises where plan_day_id = p_plan_day_id)
     is distinct from
     (select array_agg(x order by x) from unnest(p_ids) as x)
  then
    raise exception 'stale_order' using errcode = 'P0001';
  end if;

  update public.plan_exercises pe
  set position = o.ordinality - 1
  from unnest(p_ids) with ordinality as o (id, ordinality)
  where pe.id = o.id and pe.plan_day_id = p_plan_day_id;
end;
$$;

-- Copies a day onto another weekday and/or client. Refuses to overwrite a day
-- that already has exercises unless p_replace is true. Returns the target day.
create function public.copy_plan_day(
  p_source_day_id uuid,
  p_target_client_id uuid,
  p_target_day_of_week smallint,
  p_replace boolean default false
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_source  public.plan_days;
  v_target  uuid;
begin
  if not private.is_coach() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select * into v_source from public.plan_days where id = p_source_day_id;
  if not found then
    raise exception 'day_not_found' using errcode = 'P0002';
  end if;

  select id into v_target from public.plan_days
  where client_id = p_target_client_id and day_of_week = p_target_day_of_week;

  if v_target = p_source_day_id then
    raise exception 'same_day' using errcode = 'P0001';
  end if;

  if v_target is null then
    insert into public.plan_days (client_id, day_of_week, title, notes)
    values (p_target_client_id, p_target_day_of_week, v_source.title, v_source.notes)
    returning id into v_target;
  else
    if not p_replace
       and exists (select 1 from public.plan_exercises where plan_day_id = v_target) then
      raise exception 'target_not_empty' using errcode = 'P0001';
    end if;
    delete from public.plan_exercises where plan_day_id = v_target;
    update public.plan_days set title = v_source.title, notes = v_source.notes
    where id = v_target;
  end if;

  insert into public.plan_exercises (
    plan_day_id, exercise_id, position, sets, reps_min, reps_max,
    duration_seconds, weight_kg, rest_seconds, notes
  )
  select v_target, exercise_id, position, sets, reps_min, reps_max,
         duration_seconds, weight_kg, rest_seconds, notes
  from public.plan_exercises where plan_day_id = p_source_day_id;

  return v_target;
end;
$$;

-- Ticks a set, or updates it when it was already ticked.
create function public.log_set(
  p_plan_exercise_id uuid,
  p_performed_on date,
  p_set_number smallint,
  p_reps_done smallint default null,
  p_duration_done integer default null,
  p_weight_done numeric default null
) returns void
language sql security invoker set search_path = '' as $$
  insert into public.workout_logs (
    plan_exercise_id, performed_on, set_number, reps_done, duration_done, weight_done
  )
  values (
    p_plan_exercise_id, p_performed_on, p_set_number,
    p_reps_done, p_duration_done, p_weight_done
  )
  on conflict (client_id, plan_exercise_id, performed_on, set_number) do update
  set reps_done = excluded.reps_done,
      duration_done = excluded.duration_done,
      weight_done = excluded.weight_done;
$$;

-- Supabase lets everyone call new functions by default; allow only what is needed.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.check_invite(text), public.ping() to anon, authenticated;
grant execute on function
  public.set_client_active(uuid, boolean),
  public.reorder_plan_exercises(uuid, uuid[]),
  public.copy_plan_day(uuid, uuid, smallint, boolean),
  public.log_set(uuid, date, smallint, smallint, integer, numeric)
to authenticated;
