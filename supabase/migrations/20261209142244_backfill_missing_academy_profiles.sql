-- Backfill auth users created before the academy profile trigger was installed.
-- Requested roles are allow-listed; admin is never assignable from user metadata.
insert into public.academy_profiles (id, full_name, academy_role, requested_role, account_status)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(u.email, ''), '@', 1), 'Learner'),
  case
    when coalesce(u.raw_user_meta_data ->> 'requested_role', 'student') = 'parent' then 'parent'
    else 'student'
  end,
  case
    when coalesce(u.raw_user_meta_data ->> 'requested_role', 'student') in ('student', 'teacher', 'parent')
      then coalesce(u.raw_user_meta_data ->> 'requested_role', 'student')
    else 'student'
  end,
  case
    when coalesce(u.raw_user_meta_data ->> 'requested_role', 'student') = 'teacher' then 'pending'
    else 'active'
  end
from auth.users u
where not exists (
  select 1 from public.academy_profiles p where p.id = u.id
)
on conflict (id) do nothing;
