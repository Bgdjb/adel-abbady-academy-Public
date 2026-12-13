# ADEL ABBADY ENGLISH ACADEMY — Master Innovation Pack

This is an additive implementation plan for the existing academy. Do not replace the application, Supabase project, authentication, profiles, courses, enrollments, quiz engine, groups, attendance, payments, notifications, PWA or current user data.

## Already present in the repository
- Supabase authentication and role-aware profiles, student/teacher/parent/admin roles, pending teacher review.
- Courses, enrollments, assignments, question bank and server-side quiz submission/grading.
- Group membership and scoped teacher access, attendance, skill progress foundations, payment records and announcements.
- Certificates, parent links/reports, student mistake remediation, AI task queue, support inbox, notifications and PWA shell.
- Existing design/personalization, teacher tools, learning studio, community, AI team, app suite and sharing utilities.

## This migration adds durable data foundations
- Mistake Vault entries and due dates; spaced-review cards.
- Teacher Margin Notes and reusable feedback templates.
- Six-skill mastery map with evidence.
- Weekly parent reports with draft/approved/sent states (sending still requires an approved delivery provider).
- Unified academy calendar and student study plans.
- Voice assignment submissions (storage upload and speech analysis require a configured storage bucket and optional speech provider).
- PDF/Word question-import review queue; extracted questions must be teacher-approved before entering the live question bank.
- Consent-gated student success stories.
- Append-only audit trail.
- Egyptian-Arabic learner error library, seeded with a small editable starter set.
- Public certificate authenticity verification that exposes only verification fields.

## 30 report ideas — delivery mapping
1 Mistake Vault — academy_mistake_vault.
2 Spaced repetition — academy_spaced_reviews.
3 Grammar Cases — use the existing question bank and exam/practice renderer; author case-based content.
4 Egyptian learner error library — academy_error_library.
5 Pronunciation capture — academy_voice_submissions; speech scoring is a separately configured provider.
6 Weekly speaking challenge — voice submissions + assignments.
7 Timed exam mode — existing server-grade quiz engine; add client timer/attempt telemetry without claiming browser lockdown.
8 Skill Map — academy_skill_progress.
9 Retake Ladder — existing question bank, tagged by skill/difficulty; generate a fresh server-selected set.
10 14-day plan — academy_study_plans.
11 Teacher intervention queue — derive from attendance, assignments, quiz attempts and group membership.
12 Quick feedback templates — academy_feedback_templates.
13 Audio feedback — academy_margin_notes.voice_url; requires private storage policy.
14 Tagged question bank — extend existing question metadata, do not create a parallel bank.
15 Error-driven exam builder — Mistake Vault + question bank.
16 PDF/Word import — academy_question_import_jobs; human approval required.
17 Lesson templates — compose existing course/lesson content with a reusable template catalogue.
18 Unified calendar — academy_calendar_events.
19 Weekly parent summary — academy_weekly_reports; teacher approval required before sending.
20 Parent status indicator — derive from skill progress, attendance and recent assessment trends.
21 Parent next-action guidance — parent report focus_areas/teacher_message.
22 Sudden decline alerts — derive from trend data and route through existing notifications.
23 Parent activity consent — obtain explicit parent consent before external/public activities; record the consent workflow.
24 Certificate verification — verify_academy_certificate.
25 Student success stories — academy_learning_stories, consent required.
26 Error-library marketing content — publish approved entries only; strip student-identifying data.
27 Backup/export — scheduled database/content export; configure provider and verify restore tests.
28 Guest teacher permissions — implement least-privilege staff membership before enabling assistants.
29 Weak-network mode — extend existing service worker with explicit offline lesson cache and queued sync; never cache private grades/answers in shared caches.
30 Monitoring — use GitHub Actions health checks plus runtime error reporting and alert routing.

## Five signature experiences
- THE MISTER progressive identity reveal: content/progression unlocks, no copied third-party character art.
- Grammar Cases: case-file lesson format with clues, suspect errors, ruling and short retrieval quiz.
- Margin Notes: every teacher correction linked to skill/rule and preserved for later review.
- Teacher-voice weekly report: draft, review, approve, then send via configured provider.
- Egyptian/Arabic error library: academy-owned content, tagged by CEFR level and skill.

## Required safety and trust rules
- All answer keys, grading and certificate issuance stay server-side.
- No secrets or service-role keys in browser code or GitHub Pages.
- RLS is mandatory for every student/parent/teacher dataset.
- Public certificate verification must return only authenticity fields.
- No public student story without explicit documented consent.
- Do not claim WhatsApp, email, speech scoring, AI/RAG or scheduled backups are live until a provider, secrets and end-to-end test are configured.
- Timed exams may log focus changes but cannot guarantee a locked browser or prevent cheating.
- Use a staged release and restore-tested backup before production migrations.

## Rollout order
1. Review and apply the SQL migration in Supabase staging, then production after backup.
2. Wire the new tables to the teacher/student/parent screens with RLS-aware queries.
3. Complete voice storage policies, certificate verification UI, and teacher-approved parent report workflow.
4. Add the 14-day plan generator, intervention queue, spaced review scheduling and tagged error-driven exam builder.
5. Add offline caching only for explicitly public/downloadable lesson assets.
6. Configure external AI, speech, email/WhatsApp, monitoring and backup providers only after cost, privacy and consent review.
