create extension if not exists pg_cron;
create or replace function private.create_daily_student_motivation_campaign()
returns integer
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  campaign_title text;
  campaign_body text;
  inserted_count integer;
  day_pick integer := (extract(doy from (now() at time zone 'Africa/Cairo'))::integer - 1) % 7;
begin
  case day_pick
    when 0 then campaign_title := 'تحدّي اليوم بدأ!'; campaign_body := 'افتح الأكاديمية وحل سؤالًا واحدًا على الأقل. خطوة صغيرة كل يوم تصنع فرقًا كبيرًا.';
    when 1 then campaign_title := 'دقيقة إنجليزي تفرق'; campaign_body := 'راجع خمس كلمات جديدة اليوم، ثم اختبر نفسك من بنك الأسئلة.';
    when 2 then campaign_title := 'ارجع لنقطة قوتك'; campaign_body := 'راجع آخر درس أكملته وحاول تحل سؤالًا من غير مساعدة.';
    when 3 then campaign_title := 'تحدّي بطل وبطة'; campaign_body := 'حافظ على سلسلة تعلمك: ادخل الأكاديمية وأنجز نشاط اليوم.';
    when 4 then campaign_title := 'مستواك بيتقدم'; campaign_body := 'خصص عشر دقائق للتدريب اليوم. الاستمرار أهم من المذاكرة الطويلة مرة واحدة.';
    when 5 then campaign_title := 'اختبر نفسك النهارده'; campaign_body := 'جرّب اختبارًا قصيرًا واكتشف المهارة التي تحتاج إلى مراجعة.';
    else campaign_title := 'يوم جديد وفرصة جديدة'; campaign_body := 'افتح دروسك وتابع تقدمك. هدف اليوم: إنجاز واحد واضح.';
  end case;
  insert into public.academy_notifications(user_id,title,body,notification_type)
  select p.id,campaign_title,campaign_body,'daily_campaign'
  from public.academy_profiles p
  where p.academy_role='student' and p.account_status='active'
    and not exists (
      select 1 from public.academy_notifications n
      where n.user_id=p.id and n.notification_type='daily_campaign'
        and (n.created_at at time zone 'Africa/Cairo')::date=(now() at time zone 'Africa/Cairo')::date
    );
  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$$;
revoke all on function private.create_daily_student_motivation_campaign() from public, anon, authenticated;
do $$ begin
  if exists(select 1 from cron.job where jobname='academy-daily-student-motivation') then
    perform cron.unschedule('academy-daily-student-motivation');
  end if;
end $$;
select cron.schedule('academy-daily-student-motivation','0 6 * * *',$$select private.create_daily_student_motivation_campaign();$$);
