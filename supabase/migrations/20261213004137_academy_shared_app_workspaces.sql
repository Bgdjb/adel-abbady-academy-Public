create table if not exists public.academy_app_workspaces (
  user_id uuid not null references auth.users(id) on delete cascade,
  app_key text not null check (app_key in ('memo','book-genius','mind-os','elabbady-teacher')),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (user_id, app_key)
);

alter table public.academy_app_workspaces enable row level security;
grant select, insert, update, delete on public.academy_app_workspaces to authenticated;

create policy "Users can read their own app workspaces"
on public.academy_app_workspaces for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own app workspaces"
on public.academy_app_workspaces for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own app workspaces"
on public.academy_app_workspaces for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own app workspaces"
on public.academy_app_workspaces for delete to authenticated
using ((select auth.uid()) = user_id);

create index if not exists academy_app_workspaces_updated_at_idx
on public.academy_app_workspaces(updated_at desc);

