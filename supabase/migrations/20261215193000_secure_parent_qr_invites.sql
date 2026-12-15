-- Secure, short-lived, single-use parent invitations.
-- The raw bearer token is returned once to the authenticated student; only its SHA-256 hash is stored.
create table if not exists public.parent_link_invites (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  redeemed_by uuid references auth.users(id),
  redeemed_at timestamptz,
  constraint parent_link_invites_expiry_check check (expires_at > created_at)
);
create index if not exists parent_link_invites_student_created_idx on public.parent_link_invites(student_id, created_at desc);
alter table public.parent_link_invites enable row level security;
revoke all on public.parent_link_invites from anon, authenticated;
grant all on public.parent_link_invites to service_role;

create or replace function public.create_parent_link_invite(p_student_id uuid default null)
returns table(invite_token text, expires_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_target uuid := coalesce(p_student_id, auth.uid());
  v_role text;
  v_token text;
  v_expires timestamptz := now() + interval '15 minutes';
begin
  if v_actor is null then raise exception 'authentication_required'; end if;
  v_role := private.current_academy_role();
  if v_role is null then raise exception 'account_not_active'; end if;
  if v_role = 'student' and v_target <> v_actor then raise exception 'not_allowed'; end if;
  if v_role = 'teacher' and not private.can_manage_academy_student(v_target) then raise exception 'not_allowed'; end if;
  if v_role not in ('student','teacher','admin') then raise exception 'not_allowed'; end if;
  if not exists (select 1 from public.academy_profiles p where p.id = v_target and p.academy_role = 'student' and p.account_status = 'active') then
    raise exception 'active_student_not_found';
  end if;
  delete from public.parent_link_invites i where i.student_id = v_target and i.redeemed_at is null;
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.parent_link_invites(student_id, token_hash, created_by, expires_at)
  values (v_target, encode(extensions.digest(v_token, 'sha256'), 'hex'), v_actor, v_expires);
  return query select v_token, v_expires;
end;
$$;

create or replace function public.redeem_parent_link_invite(p_token text, p_relationship text default 'ولي أمر')
returns table(student_id uuid, student_name text)
language plpgsql security definer set search_path = ''
as $$
declare
  v_parent uuid := auth.uid();
  v_parent_phone text;
  v_student uuid;
  v_student_name text;
  v_student_parent_phone text;
  v_role text;
begin
  if v_parent is null then raise exception 'authentication_required'; end if;
  if p_token is null or length(p_token) <> 64 or p_token !~ '^[a-f0-9]{64}$' then raise exception 'invalid_or_expired_invite'; end if;
  v_role := private.current_academy_role();
  if v_role <> 'parent' then raise exception 'parent_account_required'; end if;
  select p.phone into v_parent_phone from public.academy_profiles p
  where p.id = v_parent and p.academy_role = 'parent' and p.account_status = 'active';
  if v_parent_phone is null then raise exception 'parent_phone_not_verified_in_profile'; end if;
  update public.parent_link_invites i set redeemed_by = v_parent, redeemed_at = now()
  where i.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
    and i.redeemed_at is null and i.expires_at > now()
  returning i.student_id into v_student;
  if v_student is null then raise exception 'invalid_or_expired_invite'; end if;
  select p.full_name, p.parent_phone into v_student_name, v_student_parent_phone
  from public.academy_profiles p where p.id = v_student and p.academy_role = 'student' and p.account_status = 'active';
  if v_student_name is null or v_student_parent_phone is null
    or right(regexp_replace(v_parent_phone, '[^0-9]', '', 'g'), 10)
       <> right(regexp_replace(v_student_parent_phone, '[^0-9]', '', 'g'), 10) then
    raise exception 'parent_phone_does_not_match_student_record';
  end if;
  insert into public.parent_student_links(parent_id, student_id, relationship, approved)
  values (v_parent, v_student, left(coalesce(nullif(p_relationship,''),'ولي أمر'),40), true)
  on conflict (parent_id, student_id) do update set approved = true, relationship = excluded.relationship;
  return query select v_student, v_student_name;
end;
$$;
revoke all on function public.create_parent_link_invite(uuid) from public, anon;
revoke all on function public.redeem_parent_link_invite(text,text) from public, anon;
grant execute on function public.create_parent_link_invite(uuid) to authenticated;
grant execute on function public.redeem_parent_link_invite(text,text) to authenticated;
