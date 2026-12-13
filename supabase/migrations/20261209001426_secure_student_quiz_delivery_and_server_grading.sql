
drop policy if exists question_bank_student_read_enrolled on public.question_bank;
create policy question_bank_student_read_enrolled on public.question_bank
for select to authenticated using (
 course_id is not null and exists(
  select 1 from public.enrollments e
  where e.course_id=question_bank.course_id and e.student_id=(select auth.uid()) and e.status='active'
 )
);
revoke select on public.question_bank from anon, authenticated;
grant select (id,course_id,lesson_id,skill,question_type,prompt,options,explanation,difficulty,created_by,created_at) on public.question_bank to authenticated;
create or replace view public.academy_exam_questions
with (security_invoker=true) as
select id,course_id,lesson_id,skill,question_type,prompt,options,difficulty
from public.question_bank;
grant select on public.academy_exam_questions to authenticated;

create or replace function private.submit_academy_quiz(
 p_course_id uuid,
 p_title text,
 p_answers jsonb
)
returns table(attempt_id uuid, score numeric, max_score numeric, submitted_at timestamptz)
language plpgsql
security definer
set search_path = public, private, pg_temp
as $function$
declare
 v_user uuid := (select auth.uid());
 v_total integer;
 v_valid integer;
 v_score integer;
 v_id uuid;
 v_submitted timestamptz := now();
begin
 if v_user is null or private.current_academy_role() <> 'student' then
   raise exception 'Student authentication required' using errcode='42501';
 end if;
 if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
   raise exception 'Answers must be a JSON object' using errcode='22023';
 end if;
 if length(btrim(coalesce(p_title,''))) < 2 or length(p_title) > 180 then
   raise exception 'Invalid quiz title' using errcode='22023';
 end if;
 select count(*) into v_total from jsonb_each(p_answers);
 if v_total < 1 or v_total > 50 then
   raise exception 'Quiz must contain between 1 and 50 answers' using errcode='22023';
 end if;
 if not exists (
   select 1 from public.enrollments e join public.courses c on c.id=e.course_id
   where e.course_id=p_course_id and e.student_id=v_user and e.status='active' and c.published=true
 ) then
   raise exception 'Active enrollment required' using errcode='42501';
 end if;
 select count(*) into v_valid
 from jsonb_each(p_answers) a
 join public.question_bank q on q.id=(a.key)::uuid and q.course_id=p_course_id;
 if v_valid <> v_total then
   raise exception 'One or more questions are invalid for this course' using errcode='22023';
 end if;
 select count(*) filter (
   where lower(btrim(coalesce(q.answer_key->>'answer',''))) =
         lower(btrim(coalesce(a.value #>> '{}','')))
 ) into v_score
 from jsonb_each(p_answers) a
 join public.question_bank q on q.id=(a.key)::uuid and q.course_id=p_course_id;
 insert into public.quiz_attempts(student_id,course_id,title,answers,score,max_score,submitted_at)
 values(v_user,p_course_id,btrim(p_title),p_answers,v_score,v_total,v_submitted)
 returning id into v_id;
 return query select v_id,v_score::numeric,v_total::numeric,v_submitted;
end;
$function$;
revoke all on function private.submit_academy_quiz(uuid,text,jsonb) from public,anon;
grant execute on function private.submit_academy_quiz(uuid,text,jsonb) to authenticated;

create or replace function public.submit_academy_quiz(p_course_id uuid,p_title text,p_answers jsonb)
returns table(attempt_id uuid,score numeric,max_score numeric,submitted_at timestamptz)
language sql
security invoker
set search_path = public, private, pg_temp
as $function$
 select * from private.submit_academy_quiz(p_course_id,p_title,p_answers);
$function$;
revoke all on function public.submit_academy_quiz(uuid,text,jsonb) from public,anon;
grant execute on function public.submit_academy_quiz(uuid,text,jsonb) to authenticated;

