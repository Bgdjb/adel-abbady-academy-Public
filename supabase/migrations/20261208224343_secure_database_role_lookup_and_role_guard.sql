
create or replace function public.current_academy_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.academy_role
  from public.academy_profiles p
  where p.id = (select auth.uid())
  limit 1
$$;

revoke all on function public.current_academy_role() from public;
grant execute on function public.current_academy_role() to authenticated;

create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is not null
     and old.academy_role is distinct from new.academy_role then
    raise exception 'Academy role changes must be performed by an administrator';
  end if;
  return new;
end;
$$;

drop trigger if exists academy_profiles_role_guard on public.academy_profiles;
create trigger academy_profiles_role_guard
before update of academy_role on public.academy_profiles
for each row execute function public.prevent_self_role_change();

revoke all on public.academy_profiles from anon;
grant select, insert, update on public.academy_profiles to authenticated;

do $$
declare
  p record;
  using_expr text;
  check_expr text;
  command text;
begin
  for p in
    select pol.polname, pol.polrelid,
           pg_get_expr(pol.polqual, pol.polrelid) as using_sql,
           pg_get_expr(pol.polwithcheck, pol.polrelid) as check_sql
    from pg_policy pol
    where pol.polrelid in (
      select c.oid from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
    )
      and (
        coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') like '%auth.jwt()%'
        or coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '') like '%auth.jwt()%'
      )
  loop
    using_expr := replace(
      p.using_sql,
      '((auth.jwt() -> ''app_metadata''::text) ->> ''academy_role''::text)',
      'public.current_academy_role()'
    );
    check_expr := replace(
      p.check_sql,
      '((auth.jwt() -> ''app_metadata''::text) ->> ''academy_role''::text)',
      'public.current_academy_role()'
    );
    command := format('alter policy %I on %s', p.polname, p.polrelid::regclass);
    if p.using_sql is not null then
      command := command || format(' using (%s)', using_expr);
    end if;
    if p.check_sql is not null then
      command := command || format(' with check (%s)', check_expr);
    end if;
    execute command;
  end loop;
end;
$$;

