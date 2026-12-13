alter table public.academy_certificates alter column issued_by drop not null;
alter table public.academy_certificates add column if not exists exam_attempt_id uuid references public.quiz_attempts(id) on delete set null;
alter table public.academy_certificates add column if not exists score numeric;
alter table public.academy_certificates add column if not exists max_score numeric;
alter table public.academy_certificates add column if not exists design_theme text not null default 'noir-gold';
create unique index if not exists academy_certificates_exam_attempt_uidx on public.academy_certificates(exam_attempt_id) where exam_attempt_id is not null;
create or replace function private.issue_perfect_exam_certificate()
returns trigger language plpgsql security definer set search_path=public,private,pg_temp as $$
declare v_student_name text; v_course_title text; v_code text; v_id uuid;
begin
 if new.submitted_at is null or new.max_score is null or new.max_score<=0 or new.score is null or new.score<new.max_score then return new; end if;
 if exists(select 1 from public.academy_certificates c where c.exam_attempt_id=new.id) then return new; end if;
 select full_name into v_student_name from public.academy_profiles where id=new.student_id;
 select title into v_course_title from public.courses where id=new.course_id;
 v_code := 'ADEL-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
 insert into public.academy_certificates(student_id,course_id,title,certificate_code,issued_by,exam_attempt_id,score,max_score,design_theme)
 values(new.student_id,new.course_id,'وسام التفوق الكامل · '||coalesce(new.title,'اختبار أكاديمي'),v_code,null,new.id,new.score,new.max_score,case when mod(extract(day from now())::int,3)=0 then 'midnight-blue' when mod(extract(day from now())::int,3)=1 then 'emerald-ivory' else 'noir-gold' end)
 on conflict (exam_attempt_id) where exam_attempt_id is not null do nothing returning id into v_id;
 if v_id is not null then
   insert into public.academy_notifications(user_id,title,body,notification_type)
   values(new.student_id,'شهادة تفوق جديدة!','حققت الدرجة الكاملة في اختبار '||coalesce(new.title,'الأكاديمية')||'. شهادتك جاهزة في قسم الشهادات.','certificate_awarded');
 end if;
 return new;
end; $$;
revoke all on function private.issue_perfect_exam_certificate() from public,anon,authenticated;
drop trigger if exists trg_issue_perfect_exam_certificate on public.quiz_attempts;
create trigger trg_issue_perfect_exam_certificate after insert or update of score,max_score,submitted_at on public.quiz_attempts for each row execute function private.issue_perfect_exam_certificate();
