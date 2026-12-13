
create table if not exists public.academy_ai_tasks (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.academy_profiles(id) on delete cascade,
  agent_id text not null check (agent_id in ('manager','grammar','vocabulary','reading','listening','writing','speaking','exam','grader','student')),
  agent_name text not null,
  task_title text not null check (char_length(task_title) between 2 and 180),
  task_type text not null default 'content',
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  result jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists academy_ai_tasks_created_by_created_at_idx on public.academy_ai_tasks(created_by, created_at desc);
create index if not exists academy_ai_tasks_status_created_at_idx on public.academy_ai_tasks(status, created_at);
alter table public.academy_ai_tasks enable row level security;
drop policy if exists "Users can view own AI tasks and admins all" on public.academy_ai_tasks;
create policy "Users can view own AI tasks and admins all" on public.academy_ai_tasks
for select to authenticated
using (created_by = (select auth.uid()) or private.current_academy_role() = 'admin');
drop policy if exists "Teachers and admins can enqueue AI tasks" on public.academy_ai_tasks;
create policy "Teachers and admins can enqueue AI tasks" on public.academy_ai_tasks
for insert to authenticated
with check (
  created_by = (select auth.uid())
  and private.current_academy_role() in ('admin','teacher')
);
revoke all on public.academy_ai_tasks from anon, public;
grant select, insert on public.academy_ai_tasks to authenticated;

