
revoke update on public.quiz_attempts from authenticated;
grant update (answers, submitted_at) on public.quiz_attempts to authenticated;
drop policy if exists "quiz_attempts_insert_own" on public.quiz_attempts;
create policy "quiz_attempts_insert_own_ungraded" on public.quiz_attempts for insert to authenticated
with check (student_id=(select auth.uid()) and score is null and max_score is null);
drop policy if exists "quiz_attempts_update_own" on public.quiz_attempts;
create policy "quiz_attempts_update_own_ungraded" on public.quiz_attempts for update to authenticated
using (student_id=(select auth.uid()) and score is null)
with check (student_id=(select auth.uid()) and score is null and max_score is null);
create policy "quiz_attempts_staff_grade" on public.quiz_attempts for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

drop policy if exists "assignments_read_published_or_staff" on public.assignments;
create policy "assignments_read_enrolled_or_staff" on public.assignments for select to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
  or (published=true and exists(select 1 from public.enrollments e where e.course_id=assignments.course_id and e.student_id=(select auth.uid()) and e.status='active'))
);

