create or replace function public.admin_review_academy_account(p_user_id uuid, p_role text, p_status text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_previous_role text;
  v_previous_status text;
begin
  if v_actor is null then
    raise exception 'authentication_required';
  end if;

  if not exists (
    select 1
    from public.academy_profiles admin_profile
    where admin_profile.id = v_actor
      and admin_profile.academy_role = 'admin'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'admin_only';
  end if;

  if p_user_id = v_actor then
    raise exception 'self_role_change_not_allowed';
  end if;

  if p_role not in ('student', 'teacher', 'parent', 'admin') then
    raise exception 'invalid_role';
  end if;

  if p_status not in ('active', 'rejected') then
    raise exception 'invalid_status';
  end if;

  select target.academy_role, target.account_status
    into v_previous_role, v_previous_status
  from public.academy_profiles target
  where target.id = p_user_id
  for update;

  if not found then
    raise exception 'account_not_found';
  end if;

  if v_previous_role = 'admin' then
    raise exception 'admin_target_protected';
  end if;

  if p_status = 'rejected' and v_previous_status <> 'pending' then
    raise exception 'pending_account_not_found';
  end if;

  if p_status = 'active' and v_previous_status not in ('pending', 'active') then
    raise exception 'account_not_eligible';
  end if;

  if p_role = 'admin' then
    if v_previous_status <> 'active' then
      raise exception 'admin_assignment_requires_active_account';
    end if;
    if not exists (
      select 1
      from private.academy_platform_owners owner_record
      where owner_record.user_id = v_actor
    ) then
      raise exception 'platform_owner_only';
    end if;
  end if;

  update public.academy_profiles
  set academy_role = case when p_status = 'active' then p_role else academy_role end,
      account_status = p_status,
      updated_at = now()
  where id = p_user_id;

  insert into public.academy_audit_log(actor_id, action, entity_type, entity_id, details)
  values (
    v_actor,
    case
      when p_status = 'rejected' then 'account_rejected'
      when v_previous_status = 'pending' then 'account_approved'
      else 'account_role_changed'
    end,
    'academy_profile',
    p_user_id::text,
    jsonb_build_object(
      'previous_role', v_previous_role,
      'role', p_role,
      'previous_status', v_previous_status,
      'status', p_status
    )
  );

  return true;
end;
$function$;

revoke execute on function public.admin_review_academy_account(uuid, text, text) from public, anon;
grant execute on function public.admin_review_academy_account(uuid, text, text) to authenticated, service_role;
