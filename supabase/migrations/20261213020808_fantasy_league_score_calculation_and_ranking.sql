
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
   select a.student_id,
          coalesce(sum(greatest(1,least(100,floor((a.score/a.max_score)*20)::integer))),0)::bigint pts,
          count(*) filter(where a.score is not null and a.max_score>0 and a.score>=a.max_score)::bigint perfect
   from public.quiz_attempts a
   cross join season s
   where a.submitted_at is not null and a.score is not null and a.max_score>0
     and a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at)
   group by a.student_id
 ), ch as (
   select a.student_id,
          coalesce(sum(greatest(1,least(30,floor((a.score/a.max_score)*15)::integer))),0)::bigint pts
   from public.academy_challenge_attempts a
   cross join season s
   where a.score is not null and a.max_score>0
     and a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at)
   group by a.student_id
 ), adj as (
   select a.student_id,coalesce(sum(a.points),0)::bigint pts
   from public.academy_fantasy_adjustments a
   cross join season s where a.season_id=s.id group by a.student_id
 )
 select st.id,st.full_name,st.grade_level,
   coalesce(q.pts,0),coalesce(ch.pts,0),coalesce(adj.pts,0),
   coalesce(q.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0),
   coalesce(q.perfect,0),
   (f.id is not null),f.badge_title,f.note
 from students st
 left join q on q.student_id=st.id
 left join ch on ch.student_id=st.id
 left join adj on adj.student_id=st.id
 cross join season s
 left join public.academy_fantasy_featured f on f.student_id=st.id and f.season_id=s.id
 order by (coalesce(q.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0)) desc, (f.id is not null) desc, st.full_name asc;
end $$;

