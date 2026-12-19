-- A coach used to get a copy of the exercise library at once, even while
-- waiting for approval. Fake sign-ups could fill the database that way, so a
-- waiting coach now gets it when an admin approves the account.

drop trigger on_coach_created on public.profiles;

create trigger on_coach_created
  after insert on public.profiles
  for each row when (new.role = 'coach' and not new.awaiting_approval)
  execute function private.give_library_to_new_coach();

-- Coaches who already wait have their copy. Nothing is added twice.
create trigger on_coach_approved
  after update of awaiting_approval on public.profiles
  for each row when (new.role = 'coach' and old.awaiting_approval and not new.awaiting_approval)
  execute function private.give_library_to_new_coach();
