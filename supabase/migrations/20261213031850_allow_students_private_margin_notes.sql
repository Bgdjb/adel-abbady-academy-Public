drop policy if exists margin_notes_student_add on public.academy_margin_notes;
create policy margin_notes_student_add
on public.academy_margin_notes
for insert
to authenticated
with check (
  student_id = (select auth.uid())
  and created_by = (select auth.uid())
  and visible_to_student = true
);

