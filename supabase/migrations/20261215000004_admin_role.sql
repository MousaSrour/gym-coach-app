-- On its own because Postgres can only use a new enum value after the
-- transaction that added it, and every migration file is one transaction.
alter type public.user_role add value 'admin';
