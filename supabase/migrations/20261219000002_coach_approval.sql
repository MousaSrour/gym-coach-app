-- A coach who joins through an admin's invite fills in details about
-- themselves and can't work until an admin approves them.

alter table public.profiles add column awaiting_approval boolean not null default false;

create table public.coach_details (
  coach_id              uuid primary key references public.profiles (id) on delete cascade,
  phone                 text not null default '' check (char_length(phone) <= 30),
  certification         text not null default '' check (char_length(certification) <= 120),
  certification_number  text not null default '' check (char_length(certification_number) <= 60),
  gym                   text not null default '' check (char_length(gym) <= 120),
  city                  text not null default '' check (char_length(city) <= 80),
  bio                   text not null default '' check (char_length(bio) <= 1000),
  created_at            timestamptz not null default now()
);

alter table public.coach_details enable row level security;
revoke all on public.coach_details from anon, authenticated;
-- Read only: the details are saved by the signup trigger.
grant select on public.coach_details to authenticated;

create policy "coach reads own details" on public.coach_details
  for select to authenticated using (coach_id = (select auth.uid()));

create policy "admin reads coach details" on public.coach_details
  for select to authenticated using ((select private.is_admin()));

-- A coach who waits for approval has none of a coach's rights.
create or replace function private.is_coach() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'coach' and is_active and not awaiting_approval
  );
$$;

-- Only check_invite and the signup change: a coach can't send invites before
-- approval, because the invite needs an active, approved inviter.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_staff         private.staff_allowlist;
  v_invite        public.invites;
  v_inviter_role  public.user_role;
  v_meta          jsonb := new.raw_user_meta_data;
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
  join public.profiles p on p.id = i.coach_id and p.is_active and not p.awaiting_approval
  where i.code = v_meta ->> 'invite_code'
    and i.used_at is null
    and i.expires_at > now()
  for update of i;

  if not found then
    raise exception 'invalid_invite' using errcode = 'P0001';
  end if;

  select role into v_inviter_role from public.profiles where id = v_invite.coach_id;

  insert into public.profiles (id, role, full_name, coach_id, locale, awaiting_approval)
  values (
    new.id,
    case when v_inviter_role = 'admin' then 'coach' else 'client' end::public.user_role,
    coalesce(nullif(left(btrim(v_meta ->> 'full_name'), 80), ''), v_invite.client_name),
    case when v_inviter_role = 'admin' then null else v_invite.coach_id end,
    case when v_meta ->> 'locale' in ('he', 'en', 'ar') then v_meta ->> 'locale' else 'he' end,
    v_inviter_role = 'admin'
  );

  if v_inviter_role = 'admin' then
    insert into public.coach_details (
      coach_id, phone, certification, certification_number, gym, city, bio
    )
    values (
      new.id,
      coalesce(left(btrim(v_meta ->> 'phone'), 30), ''),
      coalesce(left(btrim(v_meta ->> 'certification'), 120), ''),
      coalesce(left(btrim(v_meta ->> 'certification_number'), 60), ''),
      coalesce(left(btrim(v_meta ->> 'gym'), 120), ''),
      coalesce(left(btrim(v_meta ->> 'city'), 80), ''),
      coalesce(left(btrim(v_meta ->> 'bio'), 1000), '')
    );
  end if;

  update public.invites set used_by = new.id, used_at = now() where id = v_invite.id;
  return new;
end;
$$;

create or replace function public.check_invite(p_code text)
returns table (coach_name text, client_name text, role public.user_role)
language sql stable security definer set search_path = '' as $$
  select p.full_name, i.client_name,
         case when p.role = 'admin' then 'coach' else 'client' end::public.user_role
  from public.invites i
  join public.profiles p on p.id = i.coach_id and p.is_active and not p.awaiting_approval
  where i.code = p_code and i.used_at is null and i.expires_at > now();
$$;

create function public.admin_approve_coach(p_coach_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.profiles set awaiting_approval = false
  where id = p_coach_id and role = 'coach' and awaiting_approval;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- The same summary as before, plus who waits for approval. Training days now
-- count per week, also when the plan has several weeks.
drop function public.admin_people();
create function public.admin_people()
returns table (
  id                 uuid,
  role               public.user_role,
  full_name          text,
  email              text,
  coach_id           uuid,
  is_active          boolean,
  created_at         timestamptz,
  training_days      integer, -- days with at least one planned exercise, per week
  last_workout_on    date,
  workouts_in_week   integer, -- days with a ticked set, in the last 7 days
  has_details        boolean, -- answered the questions; never what the answers are
  awaiting_approval  boolean
)
language sql stable security definer set search_path = '' as $$
  select
    p.id, p.role, p.full_name, u.email::text, p.coach_id, p.is_active, p.created_at,
    (
      select ceil(count(*)::numeric / p.plan_weeks)::integer from public.plan_days pd
      where pd.client_id = p.id
        and exists (select 1 from public.plan_exercises pe where pe.plan_day_id = pd.id)
    ),
    (select max(l.performed_on) from public.workout_logs l where l.client_id = p.id),
    (
      select count(distinct l.performed_on)::integer from public.workout_logs l
      where l.client_id = p.id and l.performed_on > private.today() - 7
    ),
    exists (select 1 from public.client_details d where d.client_id = p.id),
    p.awaiting_approval
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.role <> 'admin' and (select private.is_admin())
  order by p.full_name;
$$;

revoke execute on function public.admin_approve_coach(uuid), public.admin_people()
from public, anon, authenticated;
grant execute on function public.admin_approve_coach(uuid), public.admin_people()
to authenticated;
