# ADEL ABBADY ENGLISH ACADEMY

Arabic-first English learning platform. React + TypeScript + Vite + Supabase.

## Run locally
1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable key.
3. Run `npm install`, then `npm run dev`.
4. Run `npm run build` to type-check and build.

## Deploy (GitHub Pages)
1. Open repository Settings → Pages.
2. Under Build and deployment, set Source to **GitHub Actions** (not Deploy from a branch). The repository root contains Vite source files; serving the root directly causes a blank page because browsers cannot execute TSX source files.
3. The `Build and deploy academy` workflow runs `npm run build` and deploys the generated `dist/` artifact.
4. Keep the repository Actions variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` configured if overriding the safe public defaults.

## Current scope
Authentication, role-aware portal shell, course browsing, teacher course creation, student enrollment, assignments/submissions, parent linked-student view, and admin overview use the existing Supabase schema. This is an initial working foundation, not a claim that all planned LMS capabilities are complete. No service-role key belongs in the browser. Staff roles must be assigned securely by an administrator; never trust a role selected in a public signup form.

## Operations extension (December 2026)
The connected Supabase project was extended additively with:
- Academy groups and group membership, with teacher ownership and parent-linked read access.
- Manual payment records in EGP (no card data or payment gateway processing).
- Targeted academy announcements and per-user in-app notifications.
- Issued certificates with unique verification codes and browser print / Save as PDF.
- Course ownership and teacher-scoped access for course units, lessons, resources, assignments, enrollments, question bank, grading, and quiz attempts.
- Parent account self-registration; parent accounts must be linked to a student by academy staff.

All new operational tables have RLS enabled. Existing records and original tables were preserved. See `supabase/migrations/` for the SQL applied to the connected project.

- Student course quizzes use a safe public question view and server-side grading; answer keys are not granted to authenticated browser clients.

- Quiz delivery is via `academy_exam_questions` (security-invoker view) and server-side grading RPC. Authenticated clients cannot select `question_bank.answer_key`; anonymous users cannot invoke grading.
- Teacher access to course content, assignments, enrollments, submissions, and quiz attempts is restricted to courses they created or groups assigned to them.
- Enrollments are unique per student/course; duplicate enroll attempts return an explanatory message.
## Release and installed-app updates
- `main` is the single production source for the public website and installed PWA; old feature branches are historical work branches, not separate live releases.
- The production service worker checks for updates on app startup and when an installed app returns to the foreground. A new release activates the updated worker and refreshes existing tabs.
- The service-worker cache version is advanced with releases so stale application-shell caches are removed. Users need an internet connection once to receive a release; offline mode then uses the most recently cached shell.
