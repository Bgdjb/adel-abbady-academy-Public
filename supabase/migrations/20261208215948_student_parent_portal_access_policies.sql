
create policy "profiles_parent_read_linked_student" on public.academy_profiles for select to authenticated
using (exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=academy_profiles.id and p.approved=true));

create policy "enrollments_student_self_enroll_published" on public.enrollments for insert to authenticated
with check (
  student_id=(select auth.uid())
  and enrolled_by is null
  and status='active'
  and exists(select 1 from public.courses c where c.id=course_id and c.published=true)
);

drop policy if exists "submissions_student_insert_own" on public.submissions;
create policy "submissions_student_insert_own_enrolled" on public.submissions for insert to authenticated
with check (
  student_id=(select auth.uid()) and score is null and teacher_feedback is null
  and exists(
    select 1 from public.assignments a
    join public.enrollments e on e.course_id=a.course_id
    where a.id=assignment_id and a.published=true
      and e.student_id=(select auth.uid()) and e.status='active'
  )
);

drop policy if exists "submissions_student_update_own_ungraded" on public.submissions;
create policy "submissions_student_update_own_ungraded" on public.submissions for update to authenticated
using (
  student_id=(select auth.uid()) and score is null
  and exists(select 1 from public.assignments a where a.id=assignment_id and a.published=true)
)
with check (student_id=(select auth.uid()) and score is null and teacher_feedback is null);

create policy "academy_assets_student_read_published_resources" on storage.objects for select to authenticated
using (
  bucket_id='academy-assets'
  and exists(
    select 1 from public.course_resources r
    join public.courses c on c.id=r.course_id
    where r.storage_path=name and c.published=true
  )
);

