
drop policy if exists "students submit own challenge attempts" on public.academy_challenge_attempts;
create policy "students submit own challenge attempts" on public.academy_challenge_attempts for insert to authenticated with check (
 student_id=auth.uid()
 and exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='student')
 and exists(select 1 from public.academy_challenges c where c.id=challenge_id and c.published=true)
);

create or replace function public.award_points_for_graded_challenge()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_points integer;
begin
 if new.score is not null and new.max_score is not null and new.max_score>0
    and (old.score is distinct from new.score) then
   v_points:=greatest(1,least(30,floor((new.score/new.max_score)*15)::integer));
   insert into public.academy_points_ledger(student_id,points,reason,source_type,source_id)
   values(new.student_id,v_points,'تقييم تحدٍ دراسي','challenge',new.id)
   on conflict(student_id,source_type,source_id) do update set points=excluded.points,reason=excluded.reason;
 end if;
 return new;
end; $$;
drop trigger if exists academy_challenge_points_after_grade on public.academy_challenge_attempts;
create trigger academy_challenge_points_after_grade after update of score on public.academy_challenge_attempts
for each row execute function public.award_points_for_graded_challenge();

create or replace function public.get_academy_group_leaderboard(p_group_id uuid)
returns table(student_id uuid, student_name text, total_points integer)
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if not (
  exists(select 1 from public.academy_group_members m where m.group_id=p_group_id and m.student_id=auth.uid())
  or exists(select 1 from public.academy_groups g where g.id=p_group_id and g.teacher_id=auth.uid())
  or exists(select 1 from public.academy_profiles p where p.id=auth.uid() and p.academy_role='admin')
 ) then raise exception 'Not allowed to view this group leaderboard'; end if;
 return query
 select m.student_id, p.full_name, coalesce(sum(l.points),0)::integer
 from public.academy_group_members m
 join public.academy_profiles p on p.id=m.student_id
 left join public.academy_points_ledger l on l.student_id=m.student_id
 where m.group_id=p_group_id
 group by m.student_id,p.full_name
 order by coalesce(sum(l.points),0) desc,p.full_name asc;
end; $$;
revoke all on function public.get_academy_group_leaderboard(uuid) from public,anon;
grant execute on function public.get_academy_group_leaderboard(uuid) to authenticated;

