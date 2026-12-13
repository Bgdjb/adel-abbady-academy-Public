
create or replace function private.create_academy_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  requested text;
  display_name text;
  initial_status text;
  initial_role text;
begin
  requested := coalesce(new.raw_user_meta_data ->> 'requested_role', 'student');
  if requested not in ('student','teacher','parent') then requested := 'student'; end if;
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1), 'Learner');
  initial_status := case when requested = 'teacher' then 'pending' else 'active' end;
  initial_role := case when requested = 'parent' then 'parent' else 'student' end;
  insert into public.academy_profiles (id, full_name, academy_role, requested_role, account_status)
  values (new.id, display_name, initial_role, requested, initial_status)
  on conflict (id) do update
  set requested_role = excluded.requested_role,
      academy_role = case when public.academy_profiles.academy_role='admin' then 'admin' else excluded.academy_role end,
      account_status = case when public.academy_profiles.academy_role='admin' then 'active' else excluded.account_status end;
  return new;
end;
$function$;

