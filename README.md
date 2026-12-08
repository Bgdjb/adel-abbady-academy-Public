# ADEL ABBADY ENGLISH ACADEMY

Arabic-first English learning platform. React + TypeScript + Vite + Supabase.

## Run locally
1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable key.
3. Run `npm install`, then `npm run dev`.
4. Run `npm run build` to type-check and build.

## Deploy
Connect this repository to Cloudflare Pages. Build command: `npm run build`; output directory: `dist`. Add both VITE_ environment variables in Pages settings.

## Current scope
Authentication, role-aware portal shell, course browsing, teacher course creation, student enrollment, assignments/submissions, parent linked-student view, and admin overview use the existing Supabase schema. This is an initial working foundation, not a claim that all planned LMS capabilities are complete. No service-role key belongs in the browser. Staff roles must be assigned securely by an administrator; never trust a role selected in a public signup form.
