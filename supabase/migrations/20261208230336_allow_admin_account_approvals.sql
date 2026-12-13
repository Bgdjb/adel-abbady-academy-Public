
create or replace function private.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if (select auth.uid()) = old.id
     and (old.academy_role is distinct from new.academy_role
       or old.account_status is distinct from new.account_status
       or old.requested_role is distinct from new.requested_role) then
    raise exception 'You cannot change your own role or approval status';
  end if;
  return new;
end;
$function$;

