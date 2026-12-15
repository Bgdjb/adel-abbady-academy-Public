drop function if exists public.academy_fantasy_leaderboard(text);
drop function if exists private.academy_fantasy_leaderboard_impl(text);

create function private.academy_fantasy_leaderboard_impl(p_grade_level text)
returns table(student_id uuid,full_name text,grade_level text,quiz_points bigint,homework_points bigint,attendance_points bigint,challenge_points bigint,bonus_points bigint,total_points bigint,perfect_exams bigint,featured boolean,badge_title text,featured_note text)
language plpgsql security definer set search_path = ''
as $function$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'يجب تسجيل الدخول'; end if;
 v_role := private.current_academy_role();
 if v_role not in ('admin','teacher') and not exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.grade_level=p_grade_level and p.academy_role='student') then raise exception 'غير مسموح بعرض هذا الصف'; end if;
 return query
 with season as (select s.id,s.starts_at,s.ends_at from public.academy_fantasy_seasons s where s.grade_level=p_grade_level and s.active=true order by s.created_at desc limit 1),
 students as (select p.id,p.full_name,p.grade_level from public.academy_profiles p where p.academy_role='student' and p.account_status='active' and p.grade_level=p_grade_level),
 quiz_best as (select distinct on(a.student_id,a.course_id,lower(trim(a.title))) a.student_id,a.score,a.max_score from public.quiz_attempts a cross join season s where a.submitted_at is not null and a.score is not null and a.max_score>0 and a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at) order by a.student_id,a.course_id,lower(trim(a.title)),(a.score/a.max_score) desc,a.submitted_at desc),
 q as (select qb.student_id,coalesce(sum(floor(greatest(0,least(1,qb.score/qb.max_score))*20)::integer),0)::bigint pts,count(*) filter(where qb.score>=qb.max_score)::bigint perfect from quiz_best qb group by qb.student_id),
 homework_best as (select distinct on(sub.student_id,sub.assignment_id) sub.student_id,sub.score,asg.max_score from public.submissions sub join public.assignments asg on asg.id=sub.assignment_id cross join season s where sub.score is not null and sub.graded_at is not null and asg.max_score>0 and sub.graded_at>=s.starts_at and (s.ends_at is null or sub.graded_at<=s.ends_at) order by sub.student_id,sub.assignment_id,(sub.score/asg.max_score) desc,sub.graded_at desc),
 hw as (select hb.student_id,coalesce(sum(floor(greatest(0,least(1,hb.score/hb.max_score))*15)::integer),0)::bigint pts from homework_best hb group by hb.student_id),
 att as (select a.student_id,coalesce(sum(case when lower(trim(a.status)) in ('present','attended','حاضر','حضور') then 5 when lower(trim(a.status)) in ('late','متأخر','متأخرة') then 3 when lower(trim(a.status)) in ('excused','معتذر','بعذر','إذن') then 2 else 0 end),0)::bigint pts from public.attendance a cross join season s where a.session_at>=s.starts_at and (s.ends_at is null or a.session_at<=s.ends_at) group by a.student_id),
 challenge_best as (select distinct on(a.student_id,a.challenge_id) a.student_id,a.score,a.max_score from public.academy_challenge_attempts a cross join season s where a.score is not null and a.max_score>0 and a.submitted_at>=s.starts_at and (s.ends_at is null or a.submitted_at<=s.ends_at) order by a.student_id,a.challenge_id,(a.score/a.max_score) desc,a.submitted_at desc),
 ch as (select cb.student_id,coalesce(sum(floor(greatest(0,least(1,cb.score/cb.max_score))*15)::integer),0)::bigint pts from challenge_best cb group by cb.student_id),
 adj as (select a.student_id,coalesce(sum(a.points),0)::bigint pts from public.academy_fantasy_adjustments a cross join season s where a.season_id=s.id group by a.student_id)
 select st.id,st.full_name,st.grade_level,coalesce(q.pts,0),coalesce(hw.pts,0),coalesce(att.pts,0),coalesce(ch.pts,0),coalesce(adj.pts,0),coalesce(q.pts,0)+coalesce(hw.pts,0)+coalesce(att.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0),coalesce(q.perfect,0),(f.id is not null),f.badge_title,f.note
 from students st cross join season s left join q on q.student_id=st.id left join hw on hw.student_id=st.id left join att on att.student_id=st.id left join ch on ch.student_id=st.id left join adj on adj.student_id=st.id left join public.academy_fantasy_featured f on f.student_id=st.id and f.season_id=s.id
 order by (coalesce(q.pts,0)+coalesce(hw.pts,0)+coalesce(att.pts,0)+coalesce(ch.pts,0)+coalesce(adj.pts,0)) desc,(f.id is not null) desc,st.full_name asc;
end
$function$;

create function public.academy_fantasy_leaderboard(p_grade_level text)
returns table(student_id uuid,full_name text,grade_level text,quiz_points bigint,homework_points bigint,attendance_points bigint,challenge_points bigint,bonus_points bigint,total_points bigint,perfect_exams bigint,featured boolean,badge_title text,featured_note text)
language sql set search_path = ''
as $function$ select * from private.academy_fantasy_leaderboard_impl(p_grade_level); $function$;
revoke all on function public.academy_fantasy_leaderboard(text) from public,anon;
grant execute on function public.academy_fantasy_leaderboard(text) to authenticated;
revoke all on function private.academy_fantasy_leaderboard_impl(text) from public,anon;\ngrant execute on function private.academy_fantasy_leaderboard_impl(text) to authenticated;
