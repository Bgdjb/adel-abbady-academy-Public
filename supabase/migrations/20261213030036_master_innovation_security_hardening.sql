-- Tighten write ownership and keep the public certificate RPC as a SECURITY INVOKER wrapper.
drop policy if exists calendar_staff_manage on public.academy_calendar_events;
create policy calendar_staff_insert on public.academy_calendar_events for insert to authenticated
 with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid())
 and (private.current_academy_role()='admin' or group_id is null or private.can_manage_academy_group(group_id)));
create policy calendar_staff_update on public.academy_calendar_events for update to authenticated
 using(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())))
 with check(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())
 and (group_id is null or private.can_manage_academy_group(group_id))));
create policy calendar_staff_delete on public.academy_calendar_events for delete to authenticated
 using(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())));

drop policy if exists error_library_staff_manage on public.academy_error_library;
create policy error_library_staff_insert on public.academy_error_library for insert to authenticated
 with check(private.current_academy_role() in ('admin','teacher'));
create policy error_library_staff_update on public.academy_error_library for update to authenticated
 using(private.current_academy_role() in ('admin','teacher')) with check(private.current_academy_role() in ('admin','teacher'));
create policy error_library_staff_delete on public.academy_error_library for delete to authenticated
 using(private.current_academy_role() in ('admin','teacher'));

drop policy if exists learning_stories_staff_manage on public.academy_learning_stories;
alter table public.academy_learning_stories add column if not exists created_by uuid references auth.users(id) default auth.uid();
create policy learning_stories_staff_insert on public.academy_learning_stories for insert to authenticated
 with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()) and (published=false or consent_confirmed=true));
create policy learning_stories_staff_update on public.academy_learning_stories for update to authenticated
 using(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())))
 with check(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid()) and (published=false or consent_confirmed=true)));
create policy learning_stories_staff_delete on public.academy_learning_stories for delete to authenticated
 using(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())));

drop policy if exists study_plans_staff_manage on public.academy_study_plans;
create policy study_plans_staff_insert on public.academy_study_plans for insert to authenticated
 with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id) and (created_by is null or created_by=(select auth.uid())));
create policy study_plans_staff_update on public.academy_study_plans for update to authenticated
 using(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id))
 with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id));
create policy study_plans_staff_delete on public.academy_study_plans for delete to authenticated
 using(private.current_academy_role()='admin');

drop policy if exists margin_notes_author_update on public.academy_margin_notes;
create policy margin_notes_author_update on public.academy_margin_notes for update to authenticated
 using(created_by=(select auth.uid()) or private.current_academy_role()='admin')
 with check((created_by=(select auth.uid()) or private.current_academy_role()='admin') and private.can_access_academy_student(student_id));

drop policy if exists weekly_reports_staff_update on public.academy_weekly_reports;
create policy weekly_reports_staff_update on public.academy_weekly_reports for update to authenticated
 using(private.current_academy_role() in ('admin','teacher') and (author_id=(select auth.uid()) or private.current_academy_role()='admin'))
 with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id)
 and (author_id=(select auth.uid()) or private.current_academy_role()='admin'));

drop policy if exists question_import_staff_all on public.academy_question_import_jobs;
create policy question_import_staff_read on public.academy_question_import_jobs for select to authenticated
 using(private.current_academy_role() in ('admin','teacher') and (created_by=(select auth.uid()) or private.current_academy_role()='admin'));
create policy question_import_staff_insert on public.academy_question_import_jobs for insert to authenticated
 with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()));
create policy question_import_staff_update on public.academy_question_import_jobs for update to authenticated
 using(private.current_academy_role() in ('admin','teacher') and (created_by=(select auth.uid()) or private.current_academy_role()='admin'))
 with check(private.current_academy_role() in ('admin','teacher') and (created_by=(select auth.uid()) or private.current_academy_role()='admin'));
create policy question_import_staff_delete on public.academy_question_import_jobs for delete to authenticated
 using(private.current_academy_role()='admin' or (private.current_academy_role()='teacher' and created_by=(select auth.uid())));

drop policy if exists voice_submissions_staff_update on public.academy_voice_submissions;
create policy voice_submissions_staff_update on public.academy_voice_submissions for update to authenticated
 using(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id))
 with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id));

create or replace function private.verify_academy_certificate(p_code text)
returns table(certificate_code text,title text,student_name text,issued_at timestamptz,valid boolean)
language sql stable security definer set search_path=public,pg_temp as $$
 select c.certificate_code,c.title,p.full_name,c.issued_at,
 (c.revoked_at is null and (c.expires_at is null or c.expires_at>now())) as valid
 from public.academy_certificates c join public.academy_profiles p on p.id=c.student_id
 where c.certificate_code=left(btrim(coalesce(p_code,'')),100) limit 1;
$$;
revoke all on function private.verify_academy_certificate(text) from public,anon,authenticated;
grant usage on schema private to anon,authenticated;
grant execute on function private.verify_academy_certificate(text) to anon,authenticated;
create or replace function public.verify_academy_certificate(p_code text)
returns table(certificate_code text,title text,student_name text,issued_at timestamptz,valid boolean)
language sql stable security invoker set search_path=public,private,pg_temp as $$
 select * from private.verify_academy_certificate(p_code);
$$;
revoke all on function public.verify_academy_certificate(text) from public;
grant execute on function public.verify_academy_certificate(text) to anon,authenticated;

