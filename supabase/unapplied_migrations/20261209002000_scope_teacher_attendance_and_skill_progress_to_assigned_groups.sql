-- Scope teacher access to attendance and skill progress to assigned groups.
-- Existing student, approved-parent, and admin access remains available.

create or replace function private.can_manage_academy_student(target_student uuid)
returns boolean
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select exists (
    select 1
    from public.academy_group_members gm
    join public.academy_groups g on g.id = gm.group_id
    where gm.student_id = target_student
      and g.teacher_id = (select auth.uid())
  );
$$;

create or replace function private.can_manage_academy_attendance(target_student uuid, target_group_label text)
returns boolean
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select exists (
    select 1
    from public.academy_group_members gm
    join public.academy_groups g on g.id = gm.group_id
    where gm.student_id = target_student
      and g.teacher_id = (select auth.uid())
      and g.name = target_group_label
  );
$$;

drop policy if exists attendance_staff_manage on public.attendance;
drop policy if exists attendance_read_related on public.attendance;

create policy attendance_admin_manage
on public.attendance for all to authenticated
using (private.current_academy_role() = 'admin')
with check (private.current_academy_role() = 'admin');

create policy attendance_teacher_manage_assigned_groups
on public.attendance for all to authenticated
using (
  private.current_academy_role() = 'teacher'
  and private.can_manage_academy_attendance(student_id, group_label)
)
with check (
  private.current_academy_role() = 'teacher'
  and recorded_by = (select auth.uid())
  and private.can_manage_academy_attendance(student_id, group_label)
);

create policy attendance_read_related
on public.attendance for select to authenticated
using (
  student_id = (select auth.uid())
  or private.current_academy_role() = 'admin'
  or (
    private.current_academy_role() = 'teacher'
    and private.can_manage_academy_attendance(student_id, group_label)
  )
  or exists (
    select 1 from public.parent_student_links p
    where p.parent_id = (select auth.uid())
      and p.student_id = attendance.student_id
      and p.approved = true
  )
);

drop policy if exists skill_progress_staff_manage on public.skill_progress;
drop policy if exists skill_progress_read_related on public.skill_progress;

create policy skill_progress_admin_manage
on public.skill_progress for all to authenticated
using (private.current_academy_role() = 'admin')
with check (private.current_academy_role() = 'admin');

create policy skill_progress_teacher_manage_assigned_students
on public.skill_progress for all to authenticated
using (
  private.current_academy_role() = 'teacher'
  and private.can_manage_academy_student(student_id)
)
with check (
  private.current_academy_role() = 'teacher'
  and private.can_manage_academy_student(student_id)
);

create policy skill_progress_read_related
on public.skill_progress for select to authenticated
using (
  student_id = (select auth.uid())
  or private.current_academy_role() = 'admin'
  or (
    private.current_academy_role() = 'teacher'
    and private.can_manage_academy_student(student_id)
  )
  or exists (
    select 1 from public.parent_student_links p
    where p.parent_id = (select auth.uid())
      and p.student_id = skill_progress.student_id
      and p.approved = true
  )
);
