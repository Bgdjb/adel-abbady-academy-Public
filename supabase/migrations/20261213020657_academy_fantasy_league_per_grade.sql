
create table if not exists public.academy_fantasy_seasons (
 id uuid primary key default gen_random_uuid(),
 grade_level text not null,
 season_name text not null default 'الموسم الدراسي 2026–2027',
 starts_at timestamptz not null default date_trunc('year', now()),
 ends_at timestamptz,
 active boolean not null default true,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 unique (grade_level, season_name)
);
create table if not exists public.academy_fantasy_adjustments (
 id uuid primary key default gen_random_uuid(),
 season_id uuid not null references public.academy_fantasy_seasons(id) on delete cascade,
 student_id uuid not null references auth.users(id) on delete cascade,
 points integer not null check (points between -500 and 500),
 reason text not null check (char_length(btrim(reason)) between 2 and 240),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now()
);
create table if not exists public.academy_fantasy_featured (
 id uuid primary key default gen_random_uuid(),
 season_id uuid not null references public.academy_fantasy_seasons(id) on delete cascade,
 student_id uuid not null references auth.users(id) on delete cascade,
 badge_title text not null default 'طالب مميز',
 note text,
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 unique (season_id, student_id)
);
alter table public.academy_fantasy_seasons enable row level security;
alter table public.academy_fantasy_adjustments enable row level security;
alter table public.academy_fantasy_featured enable row level security;
drop policy if exists fantasy_seasons_read on public.academy_fantasy_seasons;
create policy fantasy_seasons_read on public.academy_fantasy_seasons for select to authenticated using (true);
drop policy if exists fantasy_seasons_admin_write on public.academy_fantasy_seasons;
create policy fantasy_seasons_admin_write on public.academy_fantasy_seasons for all to authenticated using (private.current_academy_role()='admin') with check (private.current_academy_role()='admin');
drop policy if exists fantasy_adjustments_admin_read on public.academy_fantasy_adjustments;
create policy fantasy_adjustments_admin_read on public.academy_fantasy_adjustments for select to authenticated using (private.current_academy_role() in ('admin','teacher') or student_id=auth.uid());
drop policy if exists fantasy_adjustments_admin_write on public.academy_fantasy_adjustments;
create policy fantasy_adjustments_admin_write on public.academy_fantasy_adjustments for insert to authenticated with check (private.current_academy_role()='admin' and created_by=auth.uid());
drop policy if exists fantasy_featured_read on public.academy_fantasy_featured;
create policy fantasy_featured_read on public.academy_fantasy_featured for select to authenticated using (private.current_academy_role() in ('admin','teacher') or student_id=auth.uid());
drop policy if exists fantasy_featured_admin_write on public.academy_fantasy_featured;
create policy fantasy_featured_admin_write on public.academy_fantasy_featured for all to authenticated using (private.current_academy_role()='admin') with check (private.current_academy_role()='admin' and created_by=auth.uid());

insert into public.academy_fantasy_seasons (grade_level, season_name, active)
select g, 'الموسم الدراسي 2026–2027', true
from (values
 ('الصف الأول الإعدادي'),('الصف الثاني الإعدادي'),('الصف الثالث الإعدادي'),
 ('الصف الأول الثانوي العام'),('الصف الثاني الثانوي العام'),('الصف الثالث الثانوي العام'),
 ('الأول الثانوي بكالوريا'),('الثاني الثانوي بكالوريا')
) as grades(g)
on conflict (grade_level, season_name) do nothing;

create or replace function public.academy_fantasy_leaderboard(p_grade_level text)
returns table (
 student_id uuid, full_name text, grade_level text,
 quiz_points bigint, challenge_points bigint, bonus_points bigint,
 total_points bigint, perfect_exams bigint, featured boolean, badge_title text, featured_note text
)
language plpgsql
security definer
set search_path = public, private
as $$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'يجب تسجيل الدخول'; end if;
 v_role := private.current_academy_role();
 if v_role not in ('admin','teacher') and not exists (
   select 1 from public.academy_profiles p where p.id=auth.uid() and p.grade_level=p_grade_level and p.academy_role='student'
 ) then raise exception 'غير مسموح بعرض هذا الصف'; end if;
 return query
 with season as (
   select s.id,s.starts_at,s.ends_at from public.academy_fantasy_seasons s
   where s.grade_level=p_grade_level and s.active=true
   order by s.created_at desc limit 1
 ), students as (
   select p.id,p.full_name,p.grade_level
   from public.academy_profiles p
   where p.academy_role='student' and p.account_status='active' and p.grade_level=p_grade_level
 ), q as (
   select a.student_id,coalesce(sum(l.points),0)::bigint pts,
          count(*) filter(where a.score is not null and a.max_score>0 and a.score>=a.max_score)::bigint perfect
   from public.quiz_attempts a
   cross join season s
   left join public.academy_points_ledger l on l.student_id=a.student_id and l.source_type='quiz_attempt' and l.source_id=a.id
   where a.submitted_at is not null and a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at)
   group by a.student_id
 ), ch as (
   select a.student_id,coalesce(sum(l.points),0)::bigint pts
   from public.academy_challenge_attempts a
   cross join season s
   left join public.academy_points_ledger l on l.student_id=a.student_id and l.source_type='challenge' and l.source_id=a.id
   where a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at)
   group by a.student_id
 ), adj as (
   select a.student_id,coalesce(sum(a.points),0)::bigint pts
   from public.academy_fantasy_adjustments a
   cross join season s
   where a.season_id=s.id group by a.student_id
 )
 select st.id,st.full_name,st.grade_level,
   coalesce(q.pts,0),coalesce(ch.pts,0),coalesce(adj.pts,0),
   coalesce(q.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0),
   coalesce(q.perfect,0),
   (f.id is not null),
   f.badge_title,f.note
 from students st
 left join q on q.student_id=st.id
 left join ch on ch.student_id=st.id
 left join adj on adj.student_id=st.id
 cross join season s
 left join public.academy_fantasy_featured f on f.student_id=st.id and f.season_id=s.id
 order by (f.id is not null) desc, (coalesce(q.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0)) desc, st.full_name asc;
end $$;
revoke all on function public.academy_fantasy_leaderboard(text) from public;
grant execute on function public.academy_fantasy_leaderboard(text) to authenticated;

