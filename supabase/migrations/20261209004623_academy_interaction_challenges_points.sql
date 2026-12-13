
create table if not exists public.academy_discussions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.academy_groups(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index if not exists academy_discussions_group_created_idx on public.academy_discussions(group_id, created_at desc);
alter table public.academy_discussions enable row level security;
drop policy if exists "group members read discussions" on public.academy_discussions;
create policy "group members read discussions" on public.academy_discussions for select to authenticated using (
  exists(select 1 from public.academy_group_members m where m.group_id=academy_discussions.group_id and m.student_id=auth.uid())
  or exists(select 1 from public.academy_groups g where g.id=academy_discussions.group_id and g.teacher_id=auth.uid())
  or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
);
drop policy if exists "group members create own discussion" on public.academy_discussions;
create policy "group members create own discussion" on public.academy_discussions for insert to authenticated with check (
  author_id=auth.uid() and (
    exists(select 1 from public.academy_group_members m where m.group_id=academy_discussions.group_id and m.student_id=auth.uid())
    or exists(select 1 from public.academy_groups g where g.id=academy_discussions.group_id and g.teacher_id=auth.uid())
    or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
  )
);
drop policy if exists "authors edit own discussions" on public.academy_discussions;
create policy "authors edit own discussions" on public.academy_discussions for update to authenticated using (author_id=auth.uid()) with check (author_id=auth.uid());
drop policy if exists "authors or staff delete discussions" on public.academy_discussions;
create policy "authors or staff delete discussions" on public.academy_discussions for delete to authenticated using (
  author_id=auth.uid() or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
  or exists(select 1 from public.academy_groups g where g.id=academy_discussions.group_id and g.teacher_id=auth.uid())
);

create table if not exists public.academy_points_ledger (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  points integer not null check(points between 1 and 100),
  reason text not null,
  source_type text not null check(source_type in ('quiz_attempt','challenge')),
  source_id uuid not null,
  created_at timestamptz not null default now(),
  unique(student_id, source_type, source_id)
);
alter table public.academy_points_ledger enable row level security;
drop policy if exists "students read own points" on public.academy_points_ledger;
create policy "students read own points" on public.academy_points_ledger for select to authenticated using(student_id=auth.uid());
revoke insert, update, delete on public.academy_points_ledger from anon, authenticated;

create table if not exists public.academy_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check(char_length(title) between 2 and 120),
  description text,
  skill text not null check(skill in ('grammar','vocabulary','reading','listening','writing','speaking','general')),
  difficulty smallint not null default 1 check(difficulty between 1 and 5),
  question_payload jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.academy_challenges enable row level security;
drop policy if exists "published challenges visible" on public.academy_challenges;
create policy "published challenges visible" on public.academy_challenges for select to authenticated using (
  published=true or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role in ('admin','teacher'))
);
drop policy if exists "staff manage challenges" on public.academy_challenges;
create policy "staff manage challenges" on public.academy_challenges for all to authenticated using (
  exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role in ('admin','teacher'))
) with check (
  created_by=auth.uid() and exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role in ('admin','teacher'))
);

create table if not exists public.academy_challenge_attempts (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.academy_challenges(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score numeric,
  max_score numeric,
  submitted_at timestamptz not null default now(),
  unique(challenge_id, student_id, submitted_at)
);
alter table public.academy_challenge_attempts enable row level security;
drop policy if exists "students read own challenge attempts" on public.academy_challenge_attempts;
create policy "students read own challenge attempts" on public.academy_challenge_attempts for select to authenticated using(student_id=auth.uid());
drop policy if exists "students submit own challenge attempts" on public.academy_challenge_attempts;
create policy "students submit own challenge attempts" on public.academy_challenge_attempts for insert to authenticated with check (
  student_id=auth.uid() and exists(select 1 from public.academy_challenges c where c.id=challenge_id and c.published=true)
);

create or replace function public.award_academy_quiz_points(p_attempt_id uuid)
returns integer language plpgsql security definer set search_path=public,pg_temp as $$
declare v_student uuid; v_score numeric; v_max numeric; v_points integer;
begin
  select student_id, score, max_score into v_student,v_score,v_max
  from public.quiz_attempts where id=p_attempt_id and submitted_at is not null;
  if v_student is null or v_student <> auth.uid() or v_max is null or v_max <= 0 then
    raise exception 'Attempt not eligible for points';
  end if;
  v_points := greatest(1, least(100, floor((v_score / v_max) * 20)::integer));
  insert into public.academy_points_ledger(student_id,points,reason,source_type,source_id)
  values(v_student,v_points,'إكمال اختبار إلكتروني','quiz_attempt',p_attempt_id)
  on conflict(student_id,source_type,source_id) do nothing;
  return v_points;
end; $$;
revoke all on function public.award_academy_quiz_points(uuid) from public, anon;
grant execute on function public.award_academy_quiz_points(uuid) to authenticated;

create or replace view public.academy_student_points as
select student_id, sum(points)::integer as total_points, count(*)::integer as earned_events
from public.academy_points_ledger group by student_id;

