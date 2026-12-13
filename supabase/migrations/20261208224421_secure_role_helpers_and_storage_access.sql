
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.current_academy_role()
returns text language sql stable security definer set search_path = public
as $$ select p.academy_role from public.academy_profiles p where p.id = (select auth.uid()) limit 1 $$;
revoke all on function private.current_academy_role() from public;
grant execute on function private.current_academy_role() to authenticated;

create or replace function private.prevent_self_role_change()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if (select auth.uid()) is not null and old.academy_role is distinct from new.academy_role then
    raise exception 'Academy role changes must be performed by an administrator';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_self_role_change() from public;

drop trigger if exists academy_profiles_role_guard on public.academy_profiles;
create trigger academy_profiles_role_guard before update of academy_role on public.academy_profiles
for each row execute function private.prevent_self_role_change();

do $$
declare p record; u text; c text; cmd text;
begin
  for p in
    select pol.polname, pol.polrelid,
      pg_get_expr(pol.polqual, pol.polrelid) as using_sql,
      pg_get_expr(pol.polwithcheck, pol.polrelid) as check_sql
    from pg_policy pol
    where pol.polrelid in (
      select cl.oid from pg_class cl join pg_namespace ns on ns.oid=cl.relnamespace
      where ns.nspname in ('public','storage')
    )
      and (
        coalesce(pg_get_expr(pol.polqual, pol.polrelid),'') like '%current_academy_role()%'
        or coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid),'') like '%current_academy_role()%'
        or coalesce(pg_get_expr(pol.polqual, pol.polrelid),'') like '%auth.jwt()%'
        or coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid),'') like '%auth.jwt()%'
      )
  loop
    u := replace(replace(p.using_sql,
      'current_academy_role()', 'private.current_academy_role()'),
      '((auth.jwt() -> ''app_metadata''::text) ->> ''academy_role''::text)', 'private.current_academy_role()');
    c := replace(replace(p.check_sql,
      'current_academy_role()', 'private.current_academy_role()'),
      '((auth.jwt() -> ''app_metadata''::text) ->> ''academy_role''::text)', 'private.current_academy_role()');
    cmd := format('alter policy %I on %s', p.polname, p.polrelid::regclass);
    if p.using_sql is not null then cmd := cmd || format(' using (%s)', u); end if;
    if p.check_sql is not null then cmd := cmd || format(' with check (%s)', c); end if;
    execute cmd;
  end loop;
end;
$$;

revoke all on function public.current_academy_role() from public, anon, authenticated;
drop function public.current_academy_role();
revoke all on function public.prevent_self_role_change() from public, anon, authenticated;
drop function public.prevent_self_role_change();
revoke all on public.academy_profiles from anon;
grant select, insert, update on public.academy_profiles to authenticated;

