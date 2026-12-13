
-- Keep student profiles visible only to the account owner, administrators,
-- and teachers who actually teach the student through an assigned group.
drop policy if exists profiles_read_self_or_staff on public.academy_profiles;
create policy profiles_read_self_or_admin_or_assigned_teacher
on public.academy_profiles for select to authenticated
using (
  id = (select auth.uid())
  or private.current_academy_role() = 'admin'
  or (
    private.current_academy_role() = 'teacher'
    and private.can_manage_academy_student(id)
  )
);

-- Parents can see published assignments only for courses their linked child
-- is actively enrolled in. Students keep their existing enrollment rule.
drop policy if exists assignments_parent_read_linked_enrolled on public.assignments;
create policy assignments_parent_read_linked_enrolled
on public.assignments for select to authenticated
using (
  published = true
  and exists (
    select 1
    from public.enrollments e
    join public.parent_student_links p on p.student_id = e.student_id
    where e.course_id = assignments.course_id
      and e.status = 'active'
      and p.parent_id = (select auth.uid())
      and p.approved = true
  )
);

-- Parent-child links are managed by administrators. Teachers may only
-- inspect/maintain links for students in their own assigned groups.
drop policy if exists parent_links_staff_manage on public.parent_student_links;
create policy parent_links_admin_manage
on public.parent_student_links for all to authenticated
using (private.current_academy_role() = 'admin')
with check (private.current_academy_role() = 'admin');

create policy parent_links_teacher_read_assigned
on public.parent_student_links for select to authenticated
using (
  private.current_academy_role() = 'teacher'
  and private.can_manage_academy_student(student_id)
);

create policy parent_links_teacher_insert_assigned
on public.parent_student_links for insert to authenticated
with check (
  private.current_academy_role() = 'teacher'
  and private.can_manage_academy_student(student_id)
);

