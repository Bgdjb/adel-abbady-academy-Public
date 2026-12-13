create or replace function private.academy_fantasy_leaderboard_impl(p_grade_level text)
returns table(
  student_id uuid,
  full_name text,
  grade_level text,
  quiz_points bigint,
  challenge_points bigint,
  bonus_points bigint,
  total_points bigint,
  perfect_exams bigint,
  featured boolean,
  badge_title text,
  featured_note text
)
language plpgsql
security definer
set search_path to 'public','private','pg_temp'
as $function$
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
 ), manual as (
   select sub.student_id,
          coalesce(sum(greatest(1,least(100,floor((sub.score/asg.max_score)*20)::integer))),0)::bigint pts,
          count(*) filter(where sub.score is not null and asg.max_score>0 and sub.score>=asg.max_score)::bigint perfect
   from public.submissions sub
   join public.assignments asg on asg.id=sub.assignment_id
   cross join season s
   where sub.score is not null and sub.graded_at is not null
     and asg.max_score>0 and sub.graded_at>=s.starts_at
     and (s.ends_at is null or sub.graded_at<=s.ends_at)
   group by sub.student_id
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
   coalesce(q.pts,0)+coalesce(manual.pts,0),
   coalesce(ch.pts,0),coalesce(adj.pts,0),
   coalesce(q.pts,0)+coalesce(manual.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0),
   coalesce(q.perfect,0)+coalesce(manual.perfect,0),
   (f.id is not null),f.badge_title,f.note
 from students st
 left join q on q.student_id=st.id
 left join manual on manual.student_id=st.id
 left join ch on ch.student_id=st.id
 left join adj on adj.student_id=st.id
 cross join season s
 left join public.academy_fantasy_featured f on f.student_id=st.id and f.season_id=s.id
 order by (coalesce(q.pts,0)+coalesce(manual.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0)) desc, (f.id is not null) desc, st.full_name asc;
end
$function$;

create or replace function private.get_academy_group_leaderboard_impl(p_group_id uuid)
returns table(student_id uuid,student_name text,total_points integer)
language plpgsql
security definer
set search_path to 'public','private','pg_temp'
as $function$
begin
 if auth.uid() is null or not (
  exists(select 1 from public.academy_group_members m where m.group_id=p_group_id and m.student_id=auth.uid())
  or exists(select 1 from public.academy_groups g where g.id=p_group_id and g.teacher_id=auth.uid())
  or private.current_academy_role()='admin'
 ) then raise exception 'Not allowed to view this group leaderboard'; end if;
 return query
 select m.student_id,p.full_name,coalesce(sum(l.points),0)::integer
 from public.academy_group_members m
 join public.academy_profiles p on p.id=m.student_id
 left join public.academy_points_ledger l on l.student_id=m.student_id
 where m.group_id=p_group_id
 group by m.student_id,p.full_name
 order by coalesce(sum(l.points),0) desc,p.full_name asc;
end;
$function$;

revoke all on function private.academy_fantasy_leaderboard_impl(text) from public,anon;
revoke all on function private.get_academy_group_leaderboard_impl(uuid) from public,anon;
grant usage on schema private to authenticated;
grant execute on function private.academy_fantasy_leaderboard_impl(text) to authenticated;
grant execute on function private.get_academy_group_leaderboard_impl(uuid) to authenticated;

create or replace function public.academy_fantasy_leaderboard(p_grade_level text)
returns table(
  student_id uuid, full_name text, grade_level text, quiz_points bigint,
  challenge_points bigint, bonus_points bigint, total_points bigint,
  perfect_exams bigint, featured boolean, badge_title text, featured_note text
)
language sql
security invoker
set search_path to 'public','private'
as $function$
 select * from private.academy_fantasy_leaderboard_impl(p_grade_level);
$function$;

create or replace function public.get_academy_group_leaderboard(p_group_id uuid)
returns table(student_id uuid,student_name text,total_points integer)
language sql
security invoker
set search_path to 'public','private'
as $function$
 select * from private.get_academy_group_leaderboard_impl(p_group_id);
$function$;

revoke all on function public.academy_fantasy_leaderboard(text) from public,anon;
revoke all on function public.get_academy_group_leaderboard(uuid) from public,anon;
grant execute on function public.academy_fantasy_leaderboard(text) to authenticated;
grant execute on function public.get_academy_group_leaderboard(uuid) to authenticated;

