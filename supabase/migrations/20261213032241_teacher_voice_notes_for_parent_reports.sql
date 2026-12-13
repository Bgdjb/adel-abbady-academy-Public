alter table public.academy_weekly_reports
add column if not exists teacher_audio_path text;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('academy-parent-report-audio','academy-parent-report-audio',false,26214400,array[
 'audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-wav'
]) on conflict (id) do nothing;

drop policy if exists academy_parent_report_audio_insert on storage.objects;
create policy academy_parent_report_audio_insert on storage.objects
for insert to authenticated
with check (
 bucket_id='academy-parent-report-audio'
 and (
   private.current_academy_role()='admin'
   or (
     private.current_academy_role()='teacher'
     and exists (
       select 1 from public.academy_weekly_reports r
       where r.id::text=split_part(name,'/',2)
         and r.student_id::text=split_part(name,'/',1)
         and r.author_id=(select auth.uid())
         and r.status='draft'
         and private.can_manage_academy_student(r.student_id)
     )
   )
 )
);

drop policy if exists academy_parent_report_audio_select on storage.objects;
create policy academy_parent_report_audio_select on storage.objects
for select to authenticated
using (
 bucket_id='academy-parent-report-audio'
 and exists (
   select 1 from public.academy_weekly_reports r
   where r.id::text=split_part(name,'/',2)
     and r.student_id::text=split_part(name,'/',1)
     and (
       private.current_academy_role()='admin'
       or (
         private.current_academy_role()='teacher'
         and private.can_manage_academy_student(r.student_id)
       )
       or (
         private.current_academy_role()='student'
         and r.student_id=(select auth.uid())
         and r.status in ('approved','sent')
       )
       or (
         private.current_academy_role()='parent'
         and r.status in ('approved','sent')
         and exists (
           select 1 from public.parent_student_links pl
           where pl.parent_id=(select auth.uid())
             and pl.student_id=r.student_id
             and pl.approved=true
         )
       )
     )
 )
);

drop policy if exists academy_parent_report_audio_delete on storage.objects;
create policy academy_parent_report_audio_delete on storage.objects
for delete to authenticated
using (
 bucket_id='academy-parent-report-audio'
 and (
   private.current_academy_role()='admin'
   or (
     private.current_academy_role()='teacher'
     and exists (
       select 1 from public.academy_weekly_reports r
       where r.id::text=split_part(name,'/',2)
         and r.student_id::text=split_part(name,'/',1)
         and r.author_id=(select auth.uid())
         and r.status='draft'
         and private.can_manage_academy_student(r.student_id)
     )
   )
 )
);

