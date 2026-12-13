# Detailed Academy Audit — 2026-12-13

## Scope and evidence
This review used repository source, GitHub Actions results for commit 4bc413359b3636999437bebb85ada224259f9f73, and the connected Supabase project's live schema/advisor output. It did not use an authenticated browser session or real student accounts, so this is a source/database audit, not a full visual end-to-end acceptance test.

## Verified implementation areas
The current navigation/source includes:
- Public/auth entry and signup/login.
- Student dashboard, courses, lessons, assignments, course exams, student profile, skill paths, study plan, daily routine, achievements, notifications, and parent-linked portal.
- Teacher/admin areas for courses, content library, question bank, assignments, attendance, students, groups, announcements, certificates, reports, support, finance, account approvals, settings, and capacity.
- Learning and creation areas: practice lab, teaching/learning lab, ecosystem, unified apps, AI assistant area, teacher workbench, teacher benchmarking, daily helper studio, design studio, 400-idea roadmap.
- Weekly parent-report route.

The student signup form requires an Egyptian mobile number and, for student signups, a parent/guardian mobile number and grade level. The student profile allows editing both contact numbers and records separate default-off WhatsApp opt-in declarations for the student's number and parent/guardian number.

## Weekly reports delivered
- Admin/teacher page: parent-reports.
- Search and pagination: 20 active students per page.
- Per-student rolling seven-day data: attendance, submitted quizzes, and graded assignments.
- WhatsApp message preview and separate open-chat actions for student and parent.
- WhatsApp actions remain disabled until the matching opt-in declaration is recorded and the phone number is valid.
- The sender must review and press Send in WhatsApp; the site does not silently send messages.

## Scheduled in-app digest
Live database migration weekly_academic_digest_notifications succeeded:
- Added parent_whatsapp_consent and student_whatsapp_consent to academy_profiles, default false.
- Enabled pg_cron.
- Created private function private.create_weekly_academic_digest_notifications(), not executable by anon/authenticated roles.
- Scheduled active job academy-weekly-parent-digest for Monday 06:00 UTC.
- The function inserts a low-detail weekly digest notification for active students and for parent accounts connected through an approved parent_student_links record.
- Verified: both consent columns exist and one active cron job is registered. A rollback-only test left no test notifications in user accounts.

## Live database snapshot
At the earlier audit:
- 29 public tables.
- 0 public tables without RLS enabled.
- 1 active student account and 0 active parent accounts.
- Database size approximately 13 MB.
- 2 Storage buckets.
These are point-in-time figures, not a capacity test.

## Current Supabase security findings
A fresh security issues/advisor check on 2026-12-13 returned warning-level findings and no critical finding in the returned security results:
1. Leaked-password protection is disabled in Auth. This remains a recommended owner-reviewed configuration change.
2. public.get_academy_group_leaderboard(p_group_id uuid) is SECURITY DEFINER and executable by authenticated users. Its live definition was inspected: it rejects requests without auth.uid(), and permits access only to a member of the requested group, that group's teacher, or an academy admin. The explicit checks appear intentional for the leaderboard's cross-row aggregate. It was not modified because revoking or changing it without replacement could break the feature. Keep this function under review and add role-based tests.
3. Supabase reported multiple permissive RLS policies across 22 table/action combinations in the prior detailed audit. Consolidate only after preserving the exact role/row access model and running student/parent/teacher/admin regression tests.

## Daily quality bot and deployment
The daily GitHub Actions workflow runs on pushes to main, every day at 02:00 UTC, and on manual dispatch. It installs dependencies, runs tests, audits production dependencies, and runs the TypeScript/Vite build. On failure it opens one issue; it reports failures but does not autonomously edit or repair production code.

For commit 4bc413359b3636999437bebb85ada224259f9f73, the following runs were checked and all completed successfully:
- Academy quality checks: 49051780138.
- Daily Academy Health Check: 49051780173.
- Build and deploy academy: 49051780142.
This confirms the workflow runs and deployment succeeded for that commit; it does not substitute for browser-based acceptance testing.

## Important limitations
- No WhatsApp Business Platform/provider credentials are configured. Automatic WhatsApp sending, approved templates, OTP number verification, delivery receipts, retries, and opt-out webhooks are not implemented.
- The consent checkboxes record a declaration; they do not independently verify who owns a phone number or prove that a parent personally consented.
- Existing AI helper screens are local/template-driven. No live AI model/provider is connected to generate lessons, create images, or edit source code autonomously.
- 10,000-student / 100GB targets are not proven. No load test or 100GB storage provisioning was performed.
- Visual inspection of every button, responsive breakpoint, and all user-role journeys remains unverified without browser-based testing and synthetic test accounts.
- The scheduled in-app digest has been registered, but its first scheduled execution and actual recipient delivery still need monitoring.

## Next priority order
1. Browser-test signup, student contact consent, report page, pagination, and WhatsApp deep links using synthetic test accounts.
2. Review and enable leaked-password protection in Supabase Auth, then test signup/login behavior.
3. Add a WhatsApp provider sandbox, number verification, approved templates, opt-out handling, and delivery monitoring before any automatic WhatsApp sending.
4. Add role-based tests for the leaderboard function and audit the 22 permissive-policy combinations before any RLS consolidation.
5. Verify the first scheduled weekly digest execution and monitor delivery/duplicate behavior.
6. Add realistic 10,000-account and peak-concurrency load tests; measure Storage bandwidth and backup recovery.
7. Only after evidence, decide whether hosting/storage capacity needs a paid upgrade.
