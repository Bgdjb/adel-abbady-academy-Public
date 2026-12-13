
alter table public.academy_challenge_attempts
 add column if not exists teacher_feedback text,
 add column if not exists graded_at timestamptz;
drop policy if exists "staff grade challenge attempts" on public.academy_challenge_attempts;
create policy "staff grade challenge attempts" on public.academy_challenge_attempts for update to authenticated
using (
 exists(select 1 from public.academy_challenges c where c.id=academy_challenge_attempts.challenge_id and c.created_by=auth.uid())
 or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
)
with check (
 exists(select 1 from public.academy_challenges c where c.id=academy_challenge_attempts.challenge_id and c.created_by=auth.uid())
 or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
);

