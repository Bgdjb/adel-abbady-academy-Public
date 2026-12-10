create table if not exists public.academy_personal_workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint academy_personal_workspaces_payload_object check (jsonb_typeof(payload) = 'object')
);

alter table public.academy_personal_workspaces enable row level security;

grant select, insert, update, delete on public.academy_personal_workspaces to authenticated;

create policy "Users can read their own personal workspace"
on public.academy_personal_workspaces
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own personal workspace"
on public.academy_personal_workspaces
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own personal workspace"
on public.academy_personal_workspaces
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own personal workspace"
on public.academy_personal_workspaces
for delete to authenticated
using ((select auth.uid()) = user_id);

create index if not exists academy_personal_workspaces_updated_at_idx
on public.academy_personal_workspaces (updated_at desc);
