create or replace function public.get_my_discussion_restriction()
returns table(id uuid, reason text, expires_at timestamptz)
language sql stable security definer set search_path=''
as $function$
select r.id,r.reason,r.expires_at from public.academy_moderation_restrictions r
where r.user_id=(select auth.uid()) and r.lifted_at is null and (r.expires_at is null or r.expires_at>now())
order by r.created_at desc limit 1;
$function$;
revoke all on function public.get_my_discussion_restriction() from public,anon;
grant execute on function public.get_my_discussion_restriction() to authenticated;