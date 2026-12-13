-- Securely establish the verified platform owner and protect role fields.
create schema if not exists private;

create table if not exists private.academy_platform_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

revoke all on table private.academy_platform_owners from public, anon, authenticated;

insert into private.academy_platform_owners (user_id)
values ('426395e3-c592-4eeb-b7ce-fd183752ff7b'::uuid)
on conflict (user_id) do nothing;

create or replace function private.current_academy_role()
returns text
language sql
stable
security definer
set search_path = public, private
as $function$
  select case
    when exists (
      select 1 from private.academy_platform_owners o
      where o.user_id = (select auth.uid())
    ) then 'admin'
    else (
      select p.academy_role
      from public.academy_profiles p
      where p.id = (select auth.uid())
      limit 1
    )
  end
$function$;

revoke all on function private.current_academy_role() from public;
grant execute on function private.current_academy_role() to authenticated, anon;

create or replace function private.guard_academy_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $function$
begin
  if (
    new.academy_role is distinct from old.academy_role
    or new.account_status is distinct from old.account_status
    or new.requested_role is distinct from old.requested_role
  ) then
    if auth.uid() is not null
       and coalesce(private.current_academy_role(), '') <> 'admin' then
      raise exception 'Only an academy administrator can change account role or approval status'
        using errcode = '42501';
    end if;
  end if;
  return new;
end
$function$;

drop trigger if exists guard_academy_profile_privileged_fields on public.academy_profiles;
create trigger guard_academy_profile_privileged_fields
before update on public.academy_profiles
for each row execute function private.guard_academy_profile_privileged_fields();

update public.academy_profiles
set academy_role = 'admin',
    account_status = 'active',
    updated_at = now()
where id = '426395e3-c592-4eeb-b7ce-fd183752ff7b'::uuid;

