-- Notify students and their approved parent accounts after an automatically graded quiz.
-- Runs in the same transaction as quiz_attempts insertion; no client-side privilege is required.

create or replace function private.notify_academy_quiz_result()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.academy_notifications (
    user_id,
    title,
    body,
    notification_type
  )
  select
    recipients.user_id,
    'نتيجة اختبار جديدة',
    'تم تصحيح اختبار "' || left(coalesce(new.title, 'اختبار'), 160) ||
      '"؛ النتيجة ' || new.score::text || ' من ' || new.max_score::text ||
      '. افتح ملفك الأكاديمي للاطلاع على التفاصيل.',
    'quiz_result'
  from (
    select new.student_id as user_id
    union
    select links.parent_id
    from public.parent_student_links as links
    where links.student_id = new.student_id
      and links.approved is true
  ) as recipients
  where recipients.user_id is not null;

  return new;
end;
$function$;

revoke all on function private.notify_academy_quiz_result() from public, anon, authenticated;

drop trigger if exists academy_quiz_result_notification on public.quiz_attempts;
create trigger academy_quiz_result_notification
after insert on public.quiz_attempts
for each row
execute function private.notify_academy_quiz_result();

