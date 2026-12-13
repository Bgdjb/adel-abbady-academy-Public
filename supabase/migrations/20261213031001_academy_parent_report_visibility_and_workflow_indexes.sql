-- Restrict parent report visibility to reports explicitly approved by staff.
drop policy if exists weekly_reports_read_related on public.academy_weekly_reports;
create policy weekly_reports_read_related
on public.academy_weekly_reports
for select
to authenticated
using (
  student_id = (select auth.uid())
  or private.current_academy_role() = 'admin'
  or (
    private.current_academy_role() = 'teacher'
    and private.can_manage_academy_student(student_id)
  )
  or (
    private.current_academy_role() = 'parent'
    and status in ('approved','sent')
    and exists (
      select 1
      from public.parent_student_links pl
      where pl.parent_id = (select auth.uid())
        and pl.student_id = academy_weekly_reports.student_id
        and pl.approved = true
    )
  )
);

-- Leaderboards are intended for signed-in academy members, never anonymous visitors.
revoke execute on function public.academy_fantasy_leaderboard(text) from public, anon;
grant execute on function public.academy_fantasy_leaderboard(text) to authenticated;
revoke execute on function public.get_academy_group_leaderboard(uuid) from public, anon;
grant execute on function public.get_academy_group_leaderboard(uuid) to authenticated;

-- Add covering indexes for high-use foreign keys and timeline queries.
create index if not exists academy_weekly_reports_student_week_idx
  on public.academy_weekly_reports(student_id, week_start desc);
create index if not exists academy_weekly_reports_author_idx
  on public.academy_weekly_reports(author_id);
create index if not exists academy_feedback_templates_created_by_idx
  on public.academy_feedback_templates(created_by);
create index if not exists academy_calendar_events_created_by_idx
  on public.academy_calendar_events(created_by);
create index if not exists academy_calendar_events_group_starts_idx
  on public.academy_calendar_events(group_id, starts_at);
create index if not exists academy_question_import_jobs_created_by_idx
  on public.academy_question_import_jobs(created_by);
create index if not exists academy_question_import_jobs_reviewed_by_idx
  on public.academy_question_import_jobs(reviewed_by);
create index if not exists academy_mistake_vault_created_by_idx
  on public.academy_mistake_vault(created_by);
create index if not exists academy_spaced_reviews_mistake_idx
  on public.academy_spaced_reviews(mistake_id);
create index if not exists academy_certificates_course_idx
  on public.academy_certificates(course_id);
create index if not exists academy_certificates_issued_by_idx
  on public.academy_certificates(issued_by);

