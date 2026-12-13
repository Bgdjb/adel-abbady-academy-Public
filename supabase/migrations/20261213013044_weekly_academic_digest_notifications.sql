create extension if not exists pg_cron with schema pg_catalog;

alter table public.academy_profiles
  add column if not exists parent_whatsapp_consent boolean not null default false,
  add column if not exists student_whatsapp_consent boolean not null default false;

comment on column public.academy_profiles.parent_whatsapp_consent is
  'Student-declared permission that the parent/guardian agreed to receive academic WhatsApp updates at parent_phone. This is not phone verification.';
comment on column public.academy_profiles.student_whatsapp_consent is
  'Student opt-in to receive academic WhatsApp updates at their own phone number.';

create or replace function private.create_weekly_academic_digest_notifications()
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  inserted_count integer := 0;
  local_today date := (now() at time zone 'Africa/Cairo')::date;
begin
  with recipients as (
    select p.id as user_id
    from public.academy_profiles p
    where p.academy_role = 'student'
      and p.account_status = 'active'
    union
    select l.parent_id as user_id
    from public.parent_student_links l
    join public.academy_profiles s on s.id = l.student_id
    join public.academy_profiles p on p.id = l.parent_id
    where l.approved = true
      and s.academy_role = 'student'
      and s.account_status = 'active'
      and p.academy_role = 'parent'
      and p.account_status = 'active'
  ),
  inserted as (
    insert into public.academy_notifications(user_id, title, body, notification_type)
    select
      r.user_id,
      'ملخص المتابعة الأسبوعي جاهز',
      'ملخص آخر 7 أيام أصبح متاحًا داخل الأكاديمية. الفترة: '
        || to_char(local_today - 7, 'DD/MM/YYYY')
        || ' إلى '
        || to_char(local_today - 1, 'DD/MM/YYYY')
        || '. افتح حسابك لمراجعة الحضور والاختبارات والواجبات.',
      'weekly_digest'
    from recipients r
    where not exists (
      select 1
      from public.academy_notifications n
      where n.user_id = r.user_id
        and n.notification_type = 'weekly_digest'
        and n.created_at >= now() - interval '7 days'
    )
    returning id
  )
  select count(*) into inserted_count from inserted;

  return inserted_count;
end;
$$;

revoke all on function private.create_weekly_academic_digest_notifications() from public, anon, authenticated;

select cron.schedule(
  'academy-weekly-parent-digest',
  '0 6 * * 1',
  'select private.create_weekly_academic_digest_notifications();'
);

