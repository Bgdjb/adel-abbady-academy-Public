insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'academy-question-imports',
  'academy-question-imports',
  false,
  52428800,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do nothing;

drop policy if exists academy_question_import_upload_own on storage.objects;
create policy academy_question_import_upload_own
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'academy-question-imports'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(name, '/', 1) = (select auth.uid())::text
    )
  )
);

drop policy if exists academy_question_import_read_own on storage.objects;
create policy academy_question_import_read_own
on storage.objects
for select
to authenticated
using (
  bucket_id = 'academy-question-imports'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(name, '/', 1) = (select auth.uid())::text
    )
  )
);

drop policy if exists academy_question_import_delete_own on storage.objects;
create policy academy_question_import_delete_own
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'academy-question-imports'
  and (
    private.current_academy_role() = 'admin'
    or (
      private.current_academy_role() = 'teacher'
      and split_part(name, '/', 1) = (select auth.uid())::text
    )
  )
);

