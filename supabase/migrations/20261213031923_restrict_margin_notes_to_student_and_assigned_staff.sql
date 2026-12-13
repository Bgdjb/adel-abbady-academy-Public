drop policy if exists margin_notes_read_related on public.academy_margin_notes;
create policy margin_notes_read_related
on public.academy_margin_notes
for select
to authenticated
using (
  student_id = (select auth.uid())
  or private.current_academy_role() = 'admin'
  or (
    private.current_academy_role() = 'teacher'
    and private.can_manage_academy_student(student_id)
    and (visible_to_student = true or created_by = (select auth.uid()))
  )
);

