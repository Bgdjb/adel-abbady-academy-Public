
alter table public.academy_profiles
  add column if not exists account_status text not null default 'pending',
  add column if not exists requested_role text not null default 'student';

alter table public.academy_profiles
  drop constraint if exists academy_profiles_account_status_check;
alter table public.academy_profiles
  add constraint academy_profiles_account_status_check
  check (account_status in ('pending','active','rejected'));

alter table public.academy_profiles
  drop constraint if exists academy_profiles_requested_role_check;
alter table public.academy_profiles
  add constraint academy_profiles_requested_role_check
  check (requested_role in ('student','teacher','parent'));

create or replace function private.create_academy_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text;
  display_name text;
begin
  requested := coalesce(new.raw_user_meta_data ->> 'requested_role', 'student');
  if requested not in ('student','teacher','parent') then
    requested := 'student';
  end if;
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1), 'Learner');
  insert into public.academy_profiles (id, full_name, academy_role, requested_role, account_status)
  values (new.id, display_name, 'student', requested, 'pending')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.create_academy_profile_for_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_academy_profile on auth.users;
create trigger on_auth_user_created_academy_profile
after insert on auth.users
for each row execute function private.create_academy_profile_for_auth_user();

create or replace function private.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if (select auth.uid()) is not null
     and (old.academy_role is distinct from new.academy_role
       or old.account_status is distinct from new.account_status
       or old.requested_role is distinct from new.requested_role) then
    raise exception 'Academy role and approval changes must be performed by an administrator';
  end if;
  return new;
end;
$function$;

drop policy if exists profiles_admin_update_all on public.academy_profiles;
create policy profiles_admin_update_all
on public.academy_profiles
for update
to authenticated
using (private.current_academy_role() = 'admin')
with check (private.current_academy_role() = 'admin');

