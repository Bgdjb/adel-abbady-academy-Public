# Academy Scale Readiness

Last reviewed: 2026-12-13

## Requested targets
- 10,000 registered students.
- 100 GB of course files and learning assets.
- Responsive use from mobile and desktop.

These are targets, not a measured capacity guarantee. A real load test is required before promising 10,000 simultaneous sessions.

## Current connected Supabase project snapshot
- Organization plan: Free.
- Database engine: PostgreSQL 17.
- Database size observed during review: approximately 13 MB.
- Profile records: 2; active student profiles: 1.
- Courses observed: 0 at the time of review.
- Supabase Free storage quota: 1 GB.
- Supabase Free database disk: 2 GB.
- Supabase Free Realtime concurrent-connection limit: 200.

Therefore, 100 GB of stored files is not enabled by the current plan. A paid storage quota and compute/database sizing must be evaluated before production use. This repository change does not upgrade billing or alter the Supabase subscription.

## Data architecture rules
1. Store PDF, image, audio, and video binaries in Supabase Storage, never as base64 inside Postgres JSON/text rows.
2. Store only file metadata and Storage object paths in course resource and lesson rows.
3. Use TUS resumable uploads for large files and unstable mobile connections. The client must show progress, retry failed chunks, and resume prior uploads.
4. Use private buckets and Storage RLS for paid course content, student submissions, and identity documents. Do not make private student files public.
5. Paginate student, notification, submission, and discussion lists. Avoid unbounded select-all calls.
6. Use indexes that match actual filter and sort patterns; review query plans before adding duplicates.
7. Keep AI provider secrets and privileged Supabase keys in Edge Function secrets, never in frontend code.
8. Keep RLS enabled and verify access with separate student, parent, teacher, and admin test accounts.

## Existing indexes confirmed during review
The database already has useful indexes for profiles by grade, course publication, units and lessons ordering, enrollment lookup, assignment lookup, submissions by student, attendance by student/date, parent links, study tasks, AI tasks, and group discussions.

## Additional candidate indexes (review before applying)
These are candidates based on current query patterns. They were not applied by this repository update; confirm live query plans first:

\`\`\`sql
create index if not exists academy_notifications_user_created_idx
  on public.academy_notifications (user_id, created_at desc);
create index if not exists quiz_attempts_student_started_idx
  on public.quiz_attempts (student_id, started_at desc);
create index if not exists course_resources_course_created_idx
  on public.course_resources (course_id, created_at desc);
create index if not exists course_resources_lesson_idx
  on public.course_resources (lesson_id) where lesson_id is not null;
create index if not exists submissions_assignment_submitted_idx
  on public.submissions (assignment_id, submitted_at desc);
create index if not exists question_bank_lesson_difficulty_idx
  on public.question_bank (lesson_id, difficulty) where lesson_id is not null;
create index if not exists attendance_group_session_idx
  on public.attendance (group_label, session_at desc);
create index if not exists academy_support_tickets_status_created_idx
  on public.academy_support_tickets (status, created_at desc);
create index if not exists academy_profiles_pending_created_idx
  on public.academy_profiles (created_at asc) where account_status = 'pending';
\`\`\`

## Release gate for 10,000 students / 100 GB
- Confirm plan quotas and expected monthly cost with the account owner before upgrading.
- Configure Storage buckets, file-size policy, private access, and lifecycle/retention rules.
- Implement and test resumable upload in the real teacher content workflow.
- Add cursor/page-based loading to every growing list.
- Run RLS tests across student/parent/teacher/admin accounts.
- Run a controlled load test for sign-in, course browsing, lesson playback, assignment submission, and notifications.
- Monitor database CPU, memory, disk, connections, Storage usage, API latency, and errors during the test.
- Do not call the target production-ready until test results are reviewed.

## Important distinction
A 10,000-student account roster is not the same as 10,000 concurrent sessions. Define expected peak concurrency from real class schedules and test that workload. Supabase Free currently allows up to 200 Realtime concurrent connections, so realtime-heavy usage at the requested scale needs a plan review and measured testing.
