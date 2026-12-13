# Detailed Academy Audit — 2026-12-13

## Scope and evidence
This review used the repository source and the connected Supabase project's live schema/advisor output. It did not use an authenticated browser session or real student accounts, so it is a source/database audit, not a full visual end-to-end acceptance test.

## Verified implementation areas
The current navigation/source includes:
- Public/auth entry and signup/login.
- Student dashboard, courses, lessons, assignments, course exams, student profile, skill paths, study plan, daily routine, achievements, notifications, and parent-linked portal.
- Teacher/admin areas for courses, content library, question bank, assignments, attendance, students, groups, announcements, certificates, reports, support, finance, account approvals, settings, and capacity.
- Learning and creation areas: practice lab, teaching/learning lab, ecosystem, unified apps, AI assistant area, teacher workbench, teacher benchmarking, daily helper studio, design studio, 400-idea roadmap.
- New weekly parent-report route.

The student signup form requires an Egyptian mobile number and, for student signups, a parent/guardian mobile number and grade level. The student profile already allowed editing both contact numbers. This update adds separate default-off WhatsApp opt-in declarations for the student's number and parent/guardian number.

## Weekly reports delivered in this update
- Admin/teacher page: parent-reports.
- Search and pagination: 20 active students per page.
- Per-student rolling seven-day data: attendance, submitted quizzes, and graded assignments.
- WhatsApp message preview, separate open-chat actions for student and parent.
- WhatsApp actions remain disabled until the matching opt-in declaration is recorded and the phone number is valid.
- The sender must review and press Send in WhatsApp; the site does not silently send messages.

## Scheduled in-app digest
Live database migration weekly_academic_digest_notifications succeeded:
- Added parent_whatsapp_consent and student_whatsapp_consent to academy_profiles, default false.
- Enabled pg_cron.
- Created private function private.create_weekly_academic_digest_notifications(), not executable by anon/authenticated roles.
- Scheduled active job academy-weekly-parent-digest for Monday 06:00 UTC.
- The function inserts a low-detail weekly digest notification for active students and for parent accounts connected through an approved parent_student_links record.
- Verified: both consent columns exist and one active cron job is registered. The weekly notification count remained zero after the rollback-only test; no test message was left in user accounts.

## Live database snapshot
- 29 public tables.
- 0 public tables without RLS enabled.
- 1 active student account and 0 active parent accounts at review time.
- Database size approximately 13 MB.
- 2 Storage buckets.
- These figures are a snapshot, not a capacity test.

## Supabase advisor findings
No critical issues were returned in the critical-severity check. Warning-level findings include:
1. Leaked-password protection is disabled in Auth.
2. public.get_academy_group_leaderboard(p_group_id uuid) is a SECURITY DEFINER function executable by signed-in users. Review whether that exposure is intentional; do not change it without checking the function's authorization logic and leaderboard requirements.
3. Multiple permissive RLS policies were detected across 22 table/action combinations. These are primarily performance/maintainability warnings; consolidate only after preserving the exact role/row access model and running role-based tests.

## Daily quality bot
The daily GitHub Actions workflow now runs on pushes to main, every day at 02:00 UTC, and on manual dispatch. It installs dependencies, runs tests, audits production dependencies, and runs the TypeScript/Vite build. On failure it opens one issue (without requiring a pre-existing label). It is a health-check bot: it reports failures; it does not autonomously edit or repair production code.

## Important limitations
- No WhatsApp Business Platform/provider credentials are configured. Automatic WhatsApp sending, approved templates, OTP number verification, delivery receipts, retries, and opt-out webhooks are not implemented.
- The consent checkboxes record a declaration; they do not independently verify who owns a phone number.
- Existing AI helper screens are local/template-driven. No live AI model/provider is connected to generate lessons, create images, or edit source code autonomously.
- 10,000-student / 100GB targets are not proven by this snapshot. No load test or 100GB storage provisioning was performed.
- Visual inspection of every button, responsive breakpoint, and all user-role journeys remains unverified without browser-based testing and test accounts.
- The current workflow run found and reported a TypeScript syntax error in the new report component; a corrective commit was pushed. The final status of the subsequent build/deploy workflow must be checked before treating the page as live.

## Next priority order
1. Confirm the corrected TypeScript build and GitHub Pages deployment.
2. Browser-test signup, student contact consent, report page, pagination, and WhatsApp deep links using synthetic test accounts.
3. Add a provider sandbox and number verification before enabling automatic WhatsApp.
4. Enable leaked-password protection after owner review.
5. Audit the leaderboard function's SECURITY DEFINER authorization.
6. Consolidate permissive RLS policies one table at a time, with student/parent/teacher/admin regression tests.
7. Add realistic 10,000-account and peak-concurrency load tests; measure Storage bandwidth and backup recovery.
8. Only after evidence, decide whether hosting/storage capacity needs a paid upgrade.
