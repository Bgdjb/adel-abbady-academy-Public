# ADEL ABBADY ENGLISH ACADEMY — Master Organization Plan

Last reviewed: 2026-12-13

## North-star targets
- 10,000 registered student accounts.
- 100 GB of learning files and media in object storage.
- Arabic-first responsive experience, with English interface support.
- Safe access for students, parents, teachers, and administrators.
- Reliable use on mobile networks and desktop browsers.

These are design targets, not current capacity guarantees. The current Supabase project remains on its observed Free plan until the account owner makes a separate hosting decision.

## 1. Product structure

### Public and access
- Public landing page and course catalogue.
- Guest browsing where content permissions allow.
- Student, parent, teacher, and administrator sign-in.
- Teacher registration requests remain pending until administrator approval.
- Do not expose private student data or paid course materials to guests.

### Student area
- Dashboard, enrolled courses, lessons, assignments, exams, grades, attendance, progress, certificates, notifications, and support.
- Learning Studio: vocabulary review, mistake log, writing self-review.
- Student profile and privacy-aware parent connection.
- Paginated history and activity lists.

### Parent area
- Linked-child overview only.
- Attendance, progress, published grades, and notifications.
- Parent access must be scoped to explicitly linked children; never trust a client-supplied student ID without server-side authorization.

### Teacher area
- Course and lesson authoring.
- Lesson planner, worksheet builder, exam blueprint.
- Question bank, assignment review, grade publishing, attendance, groups, and student support.
- Teacher accounts require approval and scoped course permissions.

### Administrator area
- Account and teacher approvals.
- Roles and access review.
- Course/content moderation.
- Operations, support, analytics, audit history, and capacity readiness.
- High-risk actions require confirmation and should be auditable.

### Shared ecosystem
- Academy remains the source of truth for identity and learning records.
- MEMO, BOOK GENIUS, MIND OS, and ELABBADY remain separate companion apps until a specific integration is implemented and tested.
- Use documented, least-privilege integration contracts; do not imply that every app currently shares every record.

## 2. Navigation and information architecture
Organize navigation into stable groups:
1. الرئيسية
2. التعلم
3. الاختبارات والواجبات
4. التقدم والإنجازات
5. التواصل والدعم
6. أدوات المدرس (teacher/admin only)
7. إدارة الأكاديمية (admin only)
8. التطبيقات المرتبطة
9. الإعدادات والتخصيص

Keep role-specific items hidden from the UI when irrelevant, but enforce every permission in database policies and server-side operations. Navigation visibility is a presentation preference, never an authorization control.

## 3. Data and storage architecture for 10,000 accounts / 100 GB files
- PostgreSQL stores relational records and metadata, not media binaries.
- Supabase Storage stores PDFs, images, audio, video, submissions, and identity documents in separate buckets by sensitivity.
- Public course previews may use public objects only when intentionally approved; paid course assets, submissions, and identity files remain private.
- Store object path, owner, course/lesson relation, MIME type, size, checksum, visibility, and timestamps in metadata.
- Use resumable TUS uploads for large files, with progress, retry, cancellation, and resume.
- Enforce upload size/type limits and authorization at the Storage policy layer.
- Use pagination/cursor loading for every growing list.
- Add indexes only after checking actual query plans and workload.
- Keep service-role and AI-provider secrets server-side (Edge Functions or another trusted backend).
- Keep backups, retention, and recovery procedures documented and tested.

## 4. Performance and reliability
- Avoid unbounded queries and loading all students/courses at once.
- Select only needed columns; batch related reads; debounce search.
- Cache safe public catalogue data; invalidate after content updates.
- Use retry/backoff for transient network errors, with clear user feedback.
- Use lazy loading for large areas and media.
- Track errors, latency, database health, storage consumption, and failed uploads.
- Test mobile/slow-network behavior and accessibility, including keyboard and screen-reader navigation.

## 5. Security and privacy gates
- Row Level Security remains enabled on all user data tables.
- Test student, parent, teacher, and admin permissions independently.
- Parents can only read linked children; students can only read their own private records.
- Teachers can only manage assigned courses/groups unless granted broader permission.
- Private documents must use short-lived signed access or authenticated downloads.
- Never put passwords, secrets, private phone numbers, or identity documents in logs.
- Keep an audit trail for role changes, grade publication, approvals, and destructive actions.
- Do not use WhatsApp or other external messaging to disclose sensitive grades unless a compliant, consented workflow is configured and verified.

## 6. AI helpers and automation
Current helper panels include local templates/rule-based workflows. They are not autonomous AI agents and do not modify production code.
To add real AI:
- Call a server-side function; never expose provider keys in the browser.
- Define allowed inputs, output schemas, rate limits, quotas, and abuse controls.
- Require teacher/admin review before publishing generated lessons, exams, or grades.
- Log usage safely without retaining unnecessary student content.
Daily GitHub Actions health checks can build/test and report failures; they do not repair code automatically.

## 7. Capacity validation plan
Separate the 10,000-account roster target from concurrent sessions. Before launch:
1. Seed a staging environment with synthetic records approaching 10,000 students and representative course/activity data.
2. Define expected concurrent usage from class schedules; test realistic ramp-up, peak, and recovery profiles.
3. Test authentication, catalogue browsing, lesson access, video delivery, assignments, grading, notifications, and parent dashboards.
4. Test 100 GB object-storage planning, upload/download throughput, bandwidth, retention, and backup recovery.
5. Verify RLS under every role and attempt cross-account access tests.
6. Review database CPU, memory, disk, connection limits, Storage quota, bandwidth, API latency, and error rates.
7. Record measured limits and remediation; do not announce readiness until the owner reviews the evidence.

## 8. Current known implementation status
- Existing code includes student/teacher learning tools, a 400-idea roadmap, teacher benchmarking, daily helper templates, personalization, navigation preferences, and a capacity dashboard.
- The capacity dashboard is informational and reads current student/course counts; it does not provision resources or run load tests.
- Navigation hide/reorder preferences are stored locally on the device.
- Some appearance preferences sync through the personal workspace payload; this does not prove every module is cross-device synchronized.
- The daily health workflow checks build health and can open a failure issue; it does not automatically fix code.
- The 100 GB storage target is not enabled on the observed Free plan. Any billing change requires the account owner's separate decision.
- Treat every roadmap item as proposed until code, tests, permissions, and production behavior confirm it is implemented.

## 9. Delivery order
1. Stabilize auth, role handling, and RLS.
2. Audit every route and navigation item against actual permissions.
3. Audit queries for pagination, selected columns, indexes, and error handling.
4. Harden file upload/download and private buckets.
5. Add automated tests for critical student/parent/teacher/admin journeys.
6. Add observability and backups.
7. Run staged load and recovery tests.
8. Only then decide hosting upgrades and production rollout.
