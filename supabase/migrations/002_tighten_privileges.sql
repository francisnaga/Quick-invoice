-- Supabase grants every privilege on new public tables by default. The app only ever reads, inserts and updates its own row.
revoke truncate, references, trigger, delete on public.workspaces from authenticated;
revoke truncate, references, trigger, delete on public.workspaces from anon;

-- Nothing in the app deletes the row (an account's data is removed with the account via ON DELETE CASCADE),
-- so a bug or a stolen session cannot wipe it with a single request.
drop policy if exists "workspaces_delete_own" on public.workspaces;
