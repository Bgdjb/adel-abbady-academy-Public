create policy moderation_restrictions_read_own_or_admin
  on public.academy_moderation_restrictions for select to authenticated
  using (user_id = (select auth.uid()) or private.current_academy_role() = 'admin');

drop policy if exists discussions_restrict_suspended_insert on public.academy_discussions;
create policy discussions_restrict_suspended_insert
  on public.academy_discussions as restrictive for insert to authenticated
  with check (not exists (
    select 1 from public.academy_moderation_restrictions r
    where r.user_id=(select auth.uid()) and r.lifted_at is null
      and (r.expires_at is null or r.expires_at>now())
  ));

drop policy if exists discussions_restrict_suspended_update on public.academy_discussions;
create policy discussions_restrict_suspended_update
  on public.academy_discussions as restrictive for update to authenticated
  using (not exists (
    select 1 from public.academy_moderation_restrictions r
    where r.user_id=(select auth.uid()) and r.lifted_at is null
      and (r.expires_at is null or r.expires_at>now())
  ))
  with check (not exists (
    select 1 from public.academy_moderation_restrictions r
    where r.user_id=(select auth.uid()) and r.lifted_at is null
      and (r.expires_at is null or r.expires_at>now())
  ));

drop function if exists private.current_user_is_discussion_restricted();
create or replace function public.get_my_discussion_restriction()
returns table(id uuid,reason text,expires_at timestamptz)
language sql stable set search_path=''
as $function$
  select r.id,r.reason,r.expires_at from public.academy_moderation_restrictions r
  where r.user_id=(select auth.uid()) and r.lifted_at is null
    and (r.expires_at is null or r.expires_at>now())
  order by r.created_at desc limit 1;
$function$;
revoke all on function public.get_my_discussion_restriction() from public,anon;
grant execute on function public.get_my_discussion_restriction() to authenticated;