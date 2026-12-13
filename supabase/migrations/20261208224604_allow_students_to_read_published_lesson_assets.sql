
alter policy academy_assets_student_read_published_resources on storage.objects
using (
  bucket_id = 'academy-assets'
  and (
    exists (
      select 1 from public.course_resources r
      join public.courses c on c.id = r.course_id
      where r.storage_path = objects.name and c.published = true
    )
    or exists (
      select 1 from public.lessons l
      join public.course_units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
      where l.media_path = objects.name and l.published = true and c.published = true
    )
  )
);

