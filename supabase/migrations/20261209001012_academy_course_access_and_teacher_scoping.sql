
alter table public.academy_groups
  add column if not exists course_id uuid references public.courses(id) on delete set null;
create index if not exists academy_groups_course_idx on public.academy_groups(course_id, teacher_id);

create or replace function private.can_manage_academy_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
 select (select auth.uid()) is not null and (
   private.current_academy_role()='admin'
   or exists(select 1 from public.courses c where c.id=p_course_id and c.created_by=(select auth.uid()))
   or exists(select 1 from public.academy_groups g where g.course_id=p_course_id and g.teacher_id=(select auth.uid()))
 );
$$;
revoke all on function private.can_manage_academy_course(uuid) from public, anon;
grant execute on function private.can_manage_academy_course(uuid) to authenticated;

drop policy if exists courses_read_published_or_staff on public.courses;
create policy courses_read_published_or_staff on public.courses
for select to anon, authenticated using (
 published=true
 or (select auth.uid()) is not null and (
   private.current_academy_role()='admin'
   or private.current_academy_role()='teacher' and (
     created_by=(select auth.uid())
     or exists(select 1 from public.academy_groups g where g.course_id=courses.id and g.teacher_id=(select auth.uid()))
   )
 )
);
drop policy if exists courses_staff_update on public.courses;
create policy courses_staff_update on public.courses
for update to authenticated using (private.can_manage_academy_course(id))
with check (private.can_manage_academy_course(id));

drop policy if exists units_read_published_or_staff on public.course_units;
create policy units_read_published_or_staff on public.course_units
for select to authenticated using (
 private.can_manage_academy_course(course_id)
 or exists(
   select 1 from public.courses c
   join public.enrollments e on e.course_id=c.id
   where c.id=course_units.course_id and c.published=true
     and e.student_id=(select auth.uid()) and e.status='active'
 )
);
drop policy if exists units_staff_manage on public.course_units;
create policy units_staff_manage on public.course_units
for all to authenticated using (private.can_manage_academy_course(course_id))
with check (private.can_manage_academy_course(course_id));

drop policy if exists lessons_read_published_or_staff on public.lessons;
create policy lessons_read_published_or_staff on public.lessons
for select to authenticated using (
 exists(
   select 1 from public.course_units u
   join public.courses c on c.id=u.course_id
   join public.enrollments e on e.course_id=c.id
   where u.id=lessons.unit_id and c.published=true and lessons.published=true
     and e.student_id=(select auth.uid()) and e.status='active'
 )
 or exists(
   select 1 from public.course_units u
   where u.id=lessons.unit_id and private.can_manage_academy_course(u.course_id)
 )
);
drop policy if exists lessons_staff_manage on public.lessons;
create policy lessons_staff_manage on public.lessons
for all to authenticated using (
 exists(select 1 from public.course_units u where u.id=lessons.unit_id and private.can_manage_academy_course(u.course_id))
) with check (
 exists(select 1 from public.course_units u where u.id=lessons.unit_id and private.can_manage_academy_course(u.course_id))
);

drop policy if exists resources_read_published on public.course_resources;
create policy resources_read_published on public.course_resources
for select to authenticated using (
 private.can_manage_academy_course(course_id)
 or exists(select 1 from public.courses c join public.enrollments e on e.course_id=c.id
   where c.id=course_resources.course_id and c.published=true and e.student_id=(select auth.uid()) and e.status='active')
);
drop policy if exists resources_staff_manage on public.course_resources;
create policy resources_staff_manage on public.course_resources
for all to authenticated using (private.can_manage_academy_course(course_id))
with check (private.can_manage_academy_course(course_id));

drop policy if exists assignments_read_enrolled_or_staff on public.assignments;
create policy assignments_read_enrolled_or_staff on public.assignments
for select to authenticated using (
 private.can_manage_academy_course(course_id)
 or (published=true and exists(select 1 from public.enrollments e where e.course_id=assignments.course_id and e.student_id=(select auth.uid()) and e.status='active'))
);
drop policy if exists assignments_staff_manage on public.assignments;
create policy assignments_staff_manage on public.assignments
for all to authenticated using (private.can_manage_academy_course(course_id))
with check (private.can_manage_academy_course(course_id));

drop policy if exists enrollments_staff_manage on public.enrollments;
create policy enrollments_staff_manage on public.enrollments
for all to authenticated using (private.can_manage_academy_course(course_id))
with check (private.can_manage_academy_course(course_id));

drop policy if exists question_bank_staff_only on public.question_bank;
create policy question_bank_staff_only on public.question_bank
for all to authenticated using (
 private.current_academy_role()='admin'
 or course_id is not null and private.can_manage_academy_course(course_id)
) with check (
 private.current_academy_role()='admin'
 or course_id is not null and private.can_manage_academy_course(course_id)
);

drop policy if exists submissions_student_read_own_or_staff_or_parent on public.submissions;
create policy submissions_student_read_own_or_staff_or_parent on public.submissions
for select to authenticated using (
 student_id=(select auth.uid())
 or exists(select 1 from public.assignments a where a.id=submissions.assignment_id and private.can_manage_academy_course(a.course_id))
 or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=submissions.student_id and p.approved=true)
);
drop policy if exists submissions_staff_grade on public.submissions;
create policy submissions_staff_grade on public.submissions
for update to authenticated using (
 exists(select 1 from public.assignments a where a.id=submissions.assignment_id and private.can_manage_academy_course(a.course_id))
) with check (
 exists(select 1 from public.assignments a where a.id=submissions.assignment_id and private.can_manage_academy_course(a.course_id))
);

drop policy if exists quiz_attempts_read_related on public.quiz_attempts;
create policy quiz_attempts_read_related on public.quiz_attempts
for select to authenticated using (
 student_id=(select auth.uid())
 or course_id is not null and private.can_manage_academy_course(course_id)
 or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=quiz_attempts.student_id and p.approved=true)
 or private.current_academy_role()='admin'
);
drop policy if exists quiz_attempts_staff_grade on public.quiz_attempts;
create policy quiz_attempts_staff_grade on public.quiz_attempts
for update to authenticated using (
 private.current_academy_role()='admin'
 or course_id is not null and private.can_manage_academy_course(course_id)
) with check (
 private.current_academy_role()='admin'
 or course_id is not null and private.can_manage_academy_course(course_id)
);

create unique index if not exists enrollments_course_student_unique on public.enrollments(course_id,student_id);

