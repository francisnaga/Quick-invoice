-- One JSON document per account. Row-level security means a signed-in user can only ever touch their own row.
create table public.workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workspaces_data_size check (octet_length(data::text) <= 4000000)
);

alter table public.workspaces enable row level security;

create policy "workspaces_select_own" on public.workspaces
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "workspaces_insert_own" on public.workspaces
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "workspaces_update_own" on public.workspaces
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "workspaces_delete_own" on public.workspaces
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.workspaces from anon;
grant select, insert, update, delete on public.workspaces to authenticated;

-- Every update bumps the version, which the app uses to detect two phones saving at once.
create or replace function public.workspaces_bump()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  new.user_id := old.user_id;
  return new;
end;
$$;

revoke execute on function public.workspaces_bump() from public, anon, authenticated;

create trigger workspaces_bump
  before update on public.workspaces
  for each row execute function public.workspaces_bump();
