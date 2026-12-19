-- Coaches can sign up by themselves and choose a plan. Nothing is paid online
-- yet, so an admin still approves every coach. A coach who joins through an
-- admin's invite is a pilot coach, free of charge.

alter table public.coach_details
  add column plan text not null default 'pilot'
  check (plan in ('pilot', 'start', 'pro', 'studio'));

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_staff         private.staff_allowlist;
  v_invite        public.invites;
  v_meta          jsonb := new.raw_user_meta_data;
  v_plan          text := 'pilot';
  v_is_coach      boolean;
begin
  delete from private.staff_allowlist
  where email = lower(new.email)
  returning * into v_staff;

  if found then
    insert into public.profiles (id, role, full_name)
    values (new.id, v_staff.role, v_staff.full_name);
    return new;
  end if;

  if not v_meta ? 'invite_code' and v_meta ->> 'plan' in ('start', 'pro', 'studio') then
    -- A coach who signed up alone and chose a plan to pay for.
    v_plan := v_meta ->> 'plan';
    v_is_coach := true;
  else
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

    select role = 'admin' into v_is_coach from public.profiles where id = v_invite.coach_id;
  end if;

  insert into public.profiles (id, role, full_name, coach_id, locale, awaiting_approval)
  values (
    new.id,
    case when v_is_coach then 'coach' else 'client' end::public.user_role,
    coalesce(
      nullif(left(btrim(v_meta ->> 'full_name'), 80), ''),
      v_invite.client_name,
      left(split_part(new.email, '@', 1), 80)
    ),
    case when v_is_coach then null else v_invite.coach_id end,
    case when v_meta ->> 'locale' in ('he', 'en', 'ar') then v_meta ->> 'locale' else 'he' end,
    v_is_coach
  );

  if v_is_coach then
    insert into public.coach_details (
      coach_id, phone, certification, certification_number, gym, city, bio, plan
    )
    values (
      new.id,
      coalesce(left(btrim(v_meta ->> 'phone'), 30), ''),
      coalesce(left(btrim(v_meta ->> 'certification'), 120), ''),
      coalesce(left(btrim(v_meta ->> 'certification_number'), 60), ''),
      coalesce(left(btrim(v_meta ->> 'gym'), 120), ''),
      coalesce(left(btrim(v_meta ->> 'city'), 80), ''),
      coalesce(left(btrim(v_meta ->> 'bio'), 1000), ''),
      v_plan
    );
  end if;

  update public.invites set used_by = new.id, used_at = now() where id = v_invite.id;
  return new;
end;
$$;
