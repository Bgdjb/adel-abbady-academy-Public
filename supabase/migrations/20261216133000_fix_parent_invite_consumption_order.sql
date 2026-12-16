create or replace function public.redeem_parent_link_invite(
  p_token text,
  p_relationship text default 'ولي أمر'
)
returns table(student_id uuid, student_name text)
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_parent uuid := auth.uid();
  v_parent_phone text;
  v_student uuid;
  v_student_name text;
  v_student_parent_phone text;
  v_role text;
  v_rows integer;
begin
  if v_parent is null then
    raise exception 'authentication_required';
  end if;

  if p_token is null or length(p_token) <> 64 or p_token !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_or_expired_invite';
  end if;

  v_role := private.current_academy_role();
  if v_role <> 'parent' then
    raise exception 'parent_account_required';
  end if;

  select p.phone into v_parent_phone
  from public.academy_profiles p
  where p.id = v_parent
    and p.academy_role = 'parent'
    and p.account_status = 'active';

  if v_parent_phone is null then
    raise exception 'parent_phone_not_verified_in_profile';
  end if;

  -- Lock the invitation, but do not consume it until the parent's phone matches.
  select i.student_id into v_student
  from public.parent_link_invites i
  where i.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and i.redeemed_at is null
    and i.expires_at > now()
  for update;

  if v_student is null then
    raise exception 'invalid_or_expired_invite';
  end if;

  select p.full_name, p.parent_phone
    into v_student_name, v_student_parent_phone
  from public.academy_profiles p
  where p.id = v_student
    and p.academy_role = 'student'
    and p.account_status = 'active';

  if v_student_name is null or v_student_parent_phone is null
    or right(regexp_replace(v_parent_phone, '[^0-9]', '', 'g'), 10)
       <> right(regexp_replace(v_student_parent_phone, '[^0-9]', '', 'g'), 10) then
    raise exception 'parent_phone_does_not_match_student_record';
  end if;

  update public.parent_link_invites i
  set redeemed_by = v_parent,
      redeemed_at = now()
  where i.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and i.redeemed_at is null
    and i.expires_at > now();

  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'invalid_or_expired_invite';
  end if;

  insert into public.parent_student_links(parent_id, student_id, relationship, approved)
  values (v_parent, v_student, left(coalesce(nullif(trim(p_relationship), ''), 'ولي أمر'), 40), true)
  on conflict (parent_id, student_id)
  do update set approved = true, relationship = excluded.relationship;

  return query select v_student, v_student_name;
end;
$function$;
