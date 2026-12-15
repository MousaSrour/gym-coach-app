-- An admin manages coaches and clients. Admins never read plans or logged
-- numbers: they only get the summary and the actions in the functions below.

-- Roles ---------------------------------------------------------------------

alter table public.profiles drop constraint profiles_coach_matches_role;
alter table public.profiles add constraint profiles_coach_matches_role
  check ((role = 'client') = (coach_id is not null));

alter table private.coach_allowlist rename to staff_allowlist;
alter table private.staff_allowlist
  add column role public.user_role not null default 'coach' check (role in ('coach', 'admin'));

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

-- Invites -------------------------------------------------------------------
-- Whoever joins gets the role below the inviter's: a coach invites clients, an
-- admin invites coaches. The role is never part of the invite or the signup
-- request, so it cannot be tampered with.

comment on column public.invites.coach_id is 'Who sent the invite: a coach or an admin.';
comment on column public.invites.client_name is 'Who is invited: a client or, by an admin, a coach.';

create policy "admin manages own invites" on public.invites
  for all to authenticated
  using (coach_id = (select auth.uid()) and (select private.is_admin()))
  with check (coach_id = (select auth.uid()) and (select private.is_admin()));

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_staff         private.staff_allowlist;
  v_invite        public.invites;
  v_inviter_role  public.user_role;
begin
  delete from private.staff_allowlist
  where email = lower(new.email)
  returning * into v_staff;

  if found then
    insert into public.profiles (id, role, full_name)
    values (new.id, v_staff.role, v_staff.full_name);
    return new;
  end if;

  -- The row lock stops two simultaneous signups from sharing one code.
  select i.* into v_invite
  from public.invites i
  join public.profiles p on p.id = i.coach_id and p.is_active
  where i.code = new.raw_user_meta_data ->> 'invite_code'
    and i.used_at is null
    and i.expires_at > now()
  for update of i;

  if not found then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;

  select role into v_inviter_role from public.profiles where id = v_invite.coach_id;

  insert into public.profiles (id, role, full_name, coach_id, locale)
  values (
    new.id,
    case when v_inviter_role = 'admin' then 'coach' else 'client' end::public.user_role,
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 80), ''),
      v_invite.client_name
    ),
    case when v_inviter_role = 'admin' then null else v_invite.coach_id end,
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

drop function public.check_invite(text);
create function public.check_invite(p_code text)
returns table (coach_name text, client_name text, role public.user_role)
language sql stable security definer set search_path = '' as $$
  select p.full_name, i.client_name,
         case when p.role = 'admin' then 'coach' else 'client' end::public.user_role
  from public.invites i
  join public.profiles p on p.id = i.coach_id and p.is_active
  where i.code = p_code and i.used_at is null and i.expires_at > now();
$$;

-- Who added each planned exercise -------------------------------------------
-- Stays the same when the client later moves to another coach. Not in the
-- column grants, so the API cannot set it.

alter table public.plan_exercises
  add column added_by uuid default auth.uid() references public.profiles (id) on delete set null;
create index plan_exercises_added_by_idx on public.plan_exercises (added_by);

update public.plan_exercises pe set added_by = pd.coach_id
from public.plan_days pd where pd.id = pe.plan_day_id;

-- The person added an exercise to a plan that the caller follows or coaches.
create function private.added_to_a_plan_of_mine(p_profile_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.plan_exercises pe
    join public.plan_days pd on pd.id = pe.plan_day_id
    where pe.added_by = p_profile_id and auth.uid() in (pd.client_id, pd.coach_id)
  );
$$;

create policy "read who added exercises to own plans" on public.profiles
  for select to authenticated
  using (
    ((select private.is_active_client()) or (select private.is_coach()))
    and private.added_to_a_plan_of_mine(id)
  );

-- Admin functions -----------------------------------------------------------

-- Everybody except admins, with a summary of their activity. Empty for others.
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
  workouts_in_week  integer  -- days with a ticked set, in the last 7 days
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
    )
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.role <> 'admin' and (select private.is_admin())
  order by p.full_name;
$$;

create function public.admin_set_active(p_user_id uuid, p_is_active boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.profiles set is_active = p_is_active
  where id = p_user_id and role <> 'admin';
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- Changing a client's coach takes the plan along.
alter table public.plan_days drop constraint plan_days_client_id_coach_id_fkey;
alter table public.plan_days add constraint plan_days_client_id_coach_id_fkey
  foreign key (client_id, coach_id) references public.profiles (id, coach_id)
  on update cascade on delete cascade;

-- Moves a client, with the plan and history, to another coach. Coaches cannot
-- see each other's exercises, so the new coach gets a copy of the planned ones.
create function public.admin_move_client(p_client_id uuid, p_coach_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old_coach_id  uuid;
  v_exercise      public.exercises;
  v_copy_id       uuid;
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select coach_id into v_old_coach_id from public.profiles
  where id = p_client_id and role = 'client'
  for update;
  if not found then
    raise exception 'client_not_found' using errcode = 'P0002';
  end if;
  if not exists (
    select 1 from public.profiles where id = p_coach_id and role = 'coach' and is_active
  ) then
    raise exception 'coach_not_found' using errcode = 'P0002';
  end if;
  if v_old_coach_id = p_coach_id then
    return;
  end if;

  for v_exercise in
    select e.* from public.exercises e
    where e.coach_id <> p_coach_id
      and exists (
        select 1
        from public.plan_exercises pe
        join public.plan_days pd on pd.id = pe.plan_day_id
        where pe.exercise_id = e.id and pd.client_id = p_client_id
      )
  loop
    -- Reuse an identical exercise, for example from an earlier move.
    select e.id into v_copy_id from public.exercises e
    where e.coach_id = p_coach_id
      and (e.name_he, e.name_en, e.muscle_group, e.description, e.video_url)
          is not distinct from
          (v_exercise.name_he, v_exercise.name_en, v_exercise.muscle_group,
           v_exercise.description, v_exercise.video_url)
    order by e.archived_at nulls first
    limit 1;

    if not found then
      insert into public.exercises (
        coach_id, name_he, name_en, muscle_group, description, video_url, archived_at
      )
      values (
        p_coach_id, v_exercise.name_he, v_exercise.name_en, v_exercise.muscle_group,
        v_exercise.description, v_exercise.video_url, v_exercise.archived_at
      )
      returning id into v_copy_id;
    end if;

    update public.plan_exercises pe set exercise_id = v_copy_id
    from public.plan_days pd
    where pd.id = pe.plan_day_id
      and pd.client_id = p_client_id
      and pe.exercise_id = v_exercise.id;

    update public.workout_logs set exercise_id = v_copy_id
    where client_id = p_client_id and exercise_id = v_exercise.id;
  end loop;

  update public.profiles set coach_id = p_coach_id where id = p_client_id;
end;
$$;

-- Permissions ---------------------------------------------------------------

revoke execute on function
  private.is_admin(), private.added_to_a_plan_of_mine(uuid)
from public;
grant execute on function
  private.is_admin(), private.added_to_a_plan_of_mine(uuid)
to authenticated;

revoke execute on function
  public.check_invite(text),
  public.admin_people(),
  public.admin_set_active(uuid, boolean),
  public.admin_move_client(uuid, uuid)
from public, anon, authenticated;
grant execute on function public.check_invite(text) to anon, authenticated;
grant execute on function
  public.admin_people(),
  public.admin_set_active(uuid, boolean),
  public.admin_move_client(uuid, uuid)
to authenticated;
