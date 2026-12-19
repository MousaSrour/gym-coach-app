-- Anyone can fill in the coach sign-up form, so an admin can turn a waiting
-- coach down. This deletes the login and everything the coach wrote. They can
-- sign up again. An approved coach can't be deleted this way.
create function public.admin_decline_coach(p_coach_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- The lock stops another admin from approving the coach halfway through.
  perform from public.profiles
  where id = p_coach_id and role = 'coach' and awaiting_approval
  for update;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  -- The profile, details and exercise library go with the login.
  delete from auth.users where id = p_coach_id;
end;
$$;

revoke execute on function public.admin_decline_coach(uuid) from public, anon, authenticated;
grant execute on function public.admin_decline_coach(uuid) to authenticated;
