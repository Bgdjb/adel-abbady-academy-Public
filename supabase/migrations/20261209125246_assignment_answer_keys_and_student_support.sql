
create table if not exists public.assignment_answer_keys (
  assignment_id uuid primary key references public.assignments(id) on delete cascade,
  answer_key text not null default '',
  explanation text,
  rubric jsonb not null default '[]'::jsonb,
  updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);
alter table public.assignment_answer_keys enable row level security;
drop policy if exists "assignment_answer_keys_staff_read" on public.assignment_answer_keys;
create policy "assignment_answer_keys_staff_read" on public.assignment_answer_keys
for select to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and private.can_manage_academy_course(a.course_id)));
drop policy if exists "assignment_answer_keys_staff_insert" on public.assignment_answer_keys;
create policy "assignment_answer_keys_staff_insert" on public.assignment_answer_keys
for insert to authenticated
with check (updated_by = (select auth.uid()) and exists (select 1 from public.assignments a where a.id = assignment_id and private.can_manage_academy_course(a.course_id)));
drop policy if exists "assignment_answer_keys_staff_update" on public.assignment_answer_keys;
create policy "assignment_answer_keys_staff_update" on public.assignment_answer_keys
for update to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and private.can_manage_academy_course(a.course_id)))
with check (updated_by = (select auth.uid()) and exists (select 1 from public.assignments a where a.id = assignment_id and private.can_manage_academy_course(a.course_id)));
drop policy if exists "assignment_answer_keys_staff_delete" on public.assignment_answer_keys;
create policy "assignment_answer_keys_staff_delete" on public.assignment_answer_keys
for delete to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and private.can_manage_academy_course(a.course_id)));

create table if not exists public.academy_support_tickets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'technical' check (category in ('technical','account','course','assignment','exam','other')),
  title text not null check (char_length(btrim(title)) between 3 and 160),
  description text not null check (char_length(btrim(description)) between 5 and 4000),
  page_key text,
  error_code text,
  browser_info jsonb not null default '{}'::jsonb,
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  diagnosis text,
  resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.academy_support_tickets enable row level security;
drop policy if exists "students_create_own_support_tickets" on public.academy_support_tickets;
create policy "students_create_own_support_tickets" on public.academy_support_tickets
for insert to authenticated with check (student_id = (select auth.uid()));
drop policy if exists "students_read_own_support_tickets" on public.academy_support_tickets;
create policy "students_read_own_support_tickets" on public.academy_support_tickets
for select to authenticated using (student_id = (select auth.uid()));
drop policy if exists "staff_read_support_tickets" on public.academy_support_tickets;
create policy "staff_read_support_tickets" on public.academy_support_tickets
for select to authenticated using (private.current_academy_role() = any (array['admin'::text,'teacher'::text]));
drop policy if exists "staff_update_support_tickets" on public.academy_support_tickets;
create policy "staff_update_support_tickets" on public.academy_support_tickets
for update to authenticated
using (private.current_academy_role() = any (array['admin'::text,'teacher'::text]))
with check (private.current_academy_role() = any (array['admin'::text,'teacher'::text]));

alter table public.academy_ai_tasks drop constraint if exists academy_ai_tasks_agent_id_check;
alter table public.academy_ai_tasks add constraint academy_ai_tasks_agent_id_check
check (agent_id = any (array['manager','grammar','vocabulary','reading','listening','writing','speaking','exam','grader','student','architect','qa','performance','database','security','ux','research','automation','documentation','release']::text[]));

