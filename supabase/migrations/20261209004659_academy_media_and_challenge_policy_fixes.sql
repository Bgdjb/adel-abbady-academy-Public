
alter table public.course_resources drop constraint if exists course_resources_resource_type_check;
alter table public.course_resources add constraint course_resources_resource_type_check
 check(resource_type = any(array['pdf','audio','image','document','link','video']));

drop policy if exists "authors edit own discussions" on public.academy_discussions;
create policy "authors edit own discussions" on public.academy_discussions for update to authenticated
using(author_id=auth.uid())
with check(author_id=auth.uid() and (
 exists(select 1 from public.academy_group_members m where m.group_id=academy_discussions.group_id and m.student_id=auth.uid())
 or exists(select 1 from public.academy_groups g where g.id=academy_discussions.group_id and g.teacher_id=auth.uid())
 or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
));

drop policy if exists "staff review challenge attempts" on public.academy_challenge_attempts;
create policy "staff review challenge attempts" on public.academy_challenge_attempts for select to authenticated using (
 exists(select 1 from public.academy_challenges c where c.id=academy_challenge_attempts.challenge_id and c.created_by=auth.uid())
 or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
);

