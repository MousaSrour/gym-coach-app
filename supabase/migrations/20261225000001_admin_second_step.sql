-- An admin sees everybody's name and email and decides who gets in, so a
-- password alone is not enough. Supabase marks a session as "aal2" once a code
-- from an authenticator app was entered. Without it an admin has no rights.
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.jwt()) ->> 'aal' = 'aal2' and exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;
