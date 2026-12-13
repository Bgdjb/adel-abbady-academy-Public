-- Restrict private academy file reads to active course enrollments.
-- Teacher access is scoped through can_manage_academy_course; uploads remain under the teacher's own prefix.
drop policy if exists academy_assets_student_read_published_resources on storage.objects;
drop policy if exists academy_assets_student_read_enrolled_resources on storage.objects;
create policy academy_assets_student_read_enrolled_resources
on storage.objects for select to authenticated
using (
  bucket_id = 'academy-assets'
  and (
    exists (
      select 1 from public.course_resources r
      join public.courses c on c.id = r.course_id
      join public.enrollments e on e.course_id = c.id
      where r.storage_path = objects.name and c.published = true
        and e.student_id = (select auth.uid()) and e.status = 'active'
    )
    or exists (
      select 1 from public.lessons l
      join public.course_units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
      join public.enrollments e on e.course_id = c.id
      where l.media_path = objects.name and l.published = true and c.published = true
        and e.student_id = (select auth.uid()) and e.status = 'active'
    )
  )
);

drop policy if exists academy_assets_staff_read on storage.objects;
drop policy if exists academy_assets_staff_read_scoped on storage.objects;
create policy academy_assets_staff_read_scoped
on storage.objects for select to authenticated
using (
  bucket_id = 'academy-assets'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and exists (
        select 1 from public.courses c
        where c.id::text = split_part(objects.name, '/', 2)
          and private.can_manage_academy_course(c.id)
      )
    )
  )
);

drop policy if exists academy_assets_staff_insert on storage.objects;
drop policy if exists academy_assets_staff_insert_scoped on storage.objects;
create policy academy_assets_staff_insert_scoped
on storage.objects for insert to authenticated
with check (
  bucket_id = 'academy-assets'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(objects.name, '/', 1) = (select auth.uid())::text
      and exists (
        select 1 from public.courses c
        where c.id::text = split_part(objects.name, '/', 2)
          and private.can_manage_academy_course(c.id)
      )
    )
  )
);

drop policy if exists academy_assets_staff_update on storage.objects;
drop policy if exists academy_assets_staff_update_scoped on storage.objects;
create policy academy_assets_staff_update_scoped
on storage.objects for update to authenticated
using (
  bucket_id = 'academy-assets'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(objects.name, '/', 1) = (select auth.uid())::text
      and exists (
        select 1 from public.courses c
        where c.id::text = split_part(objects.name, '/', 2)
          and private.can_manage_academy_course(c.id)
      )
    )
  )
)
with check (
  bucket_id = 'academy-assets'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(objects.name, '/', 1) = (select auth.uid())::text
      and exists (
        select 1 from public.courses c
        where c.id::text = split_part(objects.name, '/', 2)
          and private.can_manage_academy_course(c.id)
      )
    )
  )
);