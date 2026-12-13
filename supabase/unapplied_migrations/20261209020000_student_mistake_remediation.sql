-- Private, owner-checked APIs for mistake-based remediation and post-submit review.
create or replace function private.get_student_mistake_questions(p_course_id uuid, p_limit integer default 20)
returns table(id uuid, course_id uuid, skill text, question_type text, prompt text, options jsonb, explanation text, difficulty smallint)
language plpgsql security definer set search_path=public,private,pg_temp
as $$
declare v_user uuid := (select auth.uid());
begin
 if v_user is null or private.current_academy_role() is distinct from 'student' then raise exception 'Student authentication required' using errcode='42501'; end if;
 if not exists(select 1 from public.enrollments e join public.courses c on c.id=e.course_id where e.student_id=v_user and e.course_id=p_course_id and e.status='active' and c.published=true) then raise exception 'Active enrollment required' using errcode='42501'; end if;
 return query
 with latest as (
  select distinct on(q.id) q.id,qa.submitted_at,
   lower(btrim(coalesce(q.answer_key->>'answer','')))=lower(btrim(coalesce(ans.value #>> '{}',''))) as is_correct
  from public.quiz_attempts qa
  cross join lateral jsonb_each(coalesce(qa.answers,'{}'::jsonb)) ans
  join public.question_bank q on q.id=(ans.key)::uuid and q.course_id=p_course_id
  where qa.student_id=v_user and qa.course_id=p_course_id and qa.submitted_at is not null
   and q.question_type in ('mcq','true_false')
  order by q.id,qa.submitted_at desc,qa.id desc
 ), wrong as (select id,submitted_at from latest where is_correct=false)
 select q.id,q.course_id,q.skill,q.question_type,q.prompt,q.options,q.explanation,q.difficulty
 from wrong w join public.question_bank q on q.id=w.id
 order by w.submitted_at desc,q.difficulty asc
 limit greatest(1,least(coalesce(p_limit,20),30));
end; $$;
revoke all on function private.get_student_mistake_questions(uuid,integer) from public,anon,authenticated;
grant execute on function private.get_student_mistake_questions(uuid,integer) to authenticated;
create or replace function public.get_student_mistake_questions(p_course_id uuid,p_limit integer default 20)
returns table(id uuid,course_id uuid,skill text,question_type text,prompt text,options jsonb,explanation text,difficulty smallint)
language sql security invoker set search_path=public,private,pg_temp
as $$ select * from private.get_student_mistake_questions(p_course_id,p_limit); $$;
revoke all on function public.get_student_mistake_questions(uuid,integer) from public,anon;
grant execute on function public.get_student_mistake_questions(uuid,integer) to authenticated;

create or replace function private.get_student_quiz_review(p_attempt_id uuid)
returns table(question_id uuid,skill text,prompt text,options jsonb,chosen_answer text,correct_answer text,explanation text,is_correct boolean)
language plpgsql security definer set search_path=public,private,pg_temp
as $$
declare v_user uuid := (select auth.uid());
begin
 if v_user is null or private.current_academy_role() is distinct from 'student' then raise exception 'Student authentication required' using errcode='42501'; end if;
 if not exists(select 1 from public.quiz_attempts qa where qa.id=p_attempt_id and qa.student_id=v_user and qa.submitted_at is not null) then raise exception 'Submitted attempt not found' using errcode='42501'; end if;
 return query
 select q.id,q.skill,q.prompt,q.options,coalesce(ans.value #>> '{}',''),coalesce(q.answer_key->>'answer',''),q.explanation,
  lower(btrim(coalesce(q.answer_key->>'answer','')))=lower(btrim(coalesce(ans.value #>> '{}','')))
 from public.quiz_attempts qa
 cross join lateral jsonb_each(coalesce(qa.answers,'{}'::jsonb)) ans
 join public.question_bank q on q.id=(ans.key)::uuid
 where qa.id=p_attempt_id and qa.student_id=v_user and qa.submitted_at is not null
 order by q.skill,q.difficulty;
end; $$;
revoke all on function private.get_student_quiz_review(uuid) from public,anon,authenticated;
grant execute on function private.get_student_quiz_review(uuid) to authenticated;
create or replace function public.get_student_quiz_review(p_attempt_id uuid)
returns table(question_id uuid,skill text,prompt text,options jsonb,chosen_answer text,correct_answer text,explanation text,is_correct boolean)
language sql security invoker set search_path=public,private,pg_temp
as $$ select * from private.get_student_quiz_review(p_attempt_id); $$;
revoke all on function public.get_student_quiz_review(uuid) from public,anon;
grant execute on function public.get_student_quiz_review(uuid) to authenticated;
