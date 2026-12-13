create or replace function private.notify_admin_of_pending_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.account_status = 'pending'
     and new.requested_role in ('teacher', 'parent') then
    insert into public.academy_notifications (user_id, title, body, notification_type)
    select p.id,
           'طلب حساب جديد',
           'وصل طلب إنشاء حساب جديد باسم ' || left(coalesce(new.full_name, 'مستخدم جديد'), 120) ||
           ' (' || case new.requested_role when 'teacher' then 'مدرس' else 'ولي أمر' end ||
           '). افتح قسم طلبات الحسابات للمراجعة والقبول أو الرفض.',
           'account_request'
    from public.academy_profiles as p
    where p.academy_role = 'admin'
      and p.account_status = 'active';
  end if;
  return new;
end;
$$;

revoke all on function private.notify_admin_of_pending_account() from public, anon, authenticated;

drop trigger if exists academy_pending_account_admin_notice on public.academy_profiles;
create trigger academy_pending_account_admin_notice
after insert on public.academy_profiles
for each row
execute function private.notify_admin_of_pending_account();
