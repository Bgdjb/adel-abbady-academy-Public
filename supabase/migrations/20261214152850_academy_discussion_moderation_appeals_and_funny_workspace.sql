alter table public.academy_app_workspaces
  drop constraint if exists academy_app_workspaces_app_key_check;
alter table public.academy_app_workspaces
  add constraint academy_app_workspaces_app_key_check
  check (app_key = any (array['memo','book-genius','mind-os','elabbady-teacher','el-abbady-funny']::text[]));

create table if not exists public.academy_moderation_restrictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 1000),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  lifted_at timestamptz,
  lifted_by uuid references auth.users(id),
  check (expires_at is null or expires_at > created_at),
  check ((lifted_at is null and lifted_by is null) or (lifted_at is not null and lifted_by is not null))
);
create unique index if not exists academy_one_active_discussion_restriction
  on public.academy_moderation_restrictions(user_id) where lifted_at is null;
create table if not exists public.academy_moderation_appeals (
  id uuid primary key default gen_random_uuid(),
  restriction_id uuid not null references public.academy_moderation_restrictions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 10 and 2000),
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  decision_note text,
  created_at timestamptz not null default now(),
  check ((status = 'pending' and reviewed_by is null and reviewed_at is null) or (status <> 'pending' and reviewed_by is not null and reviewed_at is not null))
);
create index if not exists academy_moderation_appeals_user_created on public.academy_moderation_appeals(user_id,created_at desc);
create index if not exists academy_moderation_appeals_status_created on public.academy_moderation_appeals(status,created_at desc);
create table if not exists public.academy_discussion_reports (
  id uuid primary key default gen_random_uuid(),
  discussion_id uuid not null references public.academy_discussions(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 1000),
  status text not null default 'pending' check (status in ('pending','reviewed','dismissed')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(discussion_id,reporter_id)
);
create index if not exists academy_discussion_reports_status_created on public.academy_discussion_reports(status,created_at desc);
alter table public.academy_moderation_restrictions enable row level security;
alter table public.academy_moderation_appeals enable row level security;
alter table public.academy_discussion_reports enable row level security;
create policy moderation_restrictions_admin_only on public.academy_moderation_restrictions for all to authenticated using (private.current_academy_role()='admin') with check (private.current_academy_role()='admin' and created_by=(select auth.uid()));
create policy moderation_appeals_read_own_or_admin on public.academy_moderation_appeals for select to authenticated using (user_id=(select auth.uid()) or private.current_academy_role()='admin');
create policy moderation_appeals_create_own on public.academy_moderation_appeals for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.academy_moderation_restrictions r where r.id=restriction_id and r.user_id=(select auth.uid()) and r.lifted_at is null));
create policy moderation_appeals_admin_review on public.academy_moderation_appeals for update to authenticated using (private.current_academy_role()='admin') with check (private.current_academy_role()='admin' and reviewed_by=(select auth.uid()));
create policy discussion_reports_read_own_or_admin on public.academy_discussion_reports for select to authenticated using (reporter_id=(select auth.uid()) or private.current_academy_role()='admin');
create policy discussion_reports_create_group_member on public.academy_discussion_reports for insert to authenticated with check (reporter_id=(select auth.uid()) and exists(select 1 from public.academy_discussions d where d.id=discussion_id and (exists(select 1 from public.academy_group_members m where m.group_id=d.group_id and m.student_id=(select auth.uid())) or exists(select 1 from public.academy_groups g where g.id=d.group_id and g.teacher_id=(select auth.uid())) or private.current_academy_role()='admin')));
create policy discussion_reports_admin_review on public.academy_discussion_reports for update to authenticated using (private.current_academy_role()='admin') with check (private.current_academy_role()='admin' and reviewed_by=(select auth.uid()));
create or replace function private.current_user_is_discussion_restricted() returns boolean language sql stable security definer set search_path='' as $function$
select exists(select 1 from public.academy_moderation_restrictions r where r.user_id=(select auth.uid()) and r.lifted_at is null and (r.expires_at is null or r.expires_at>now()));
$function$;
revoke all on function private.current_user_is_discussion_restricted() from public,anon;
grant execute on function private.current_user_is_discussion_restricted() to authenticated;
create policy discussions_restrict_suspended_insert on public.academy_discussions as restrictive for insert to authenticated with check (not private.current_user_is_discussion_restricted());
create policy discussions_restrict_suspended_update on public.academy_discussions as restrictive for update to authenticated using (not private.current_user_is_discussion_restricted()) with check (not private.current_user_is_discussion_restricted());
grant select,insert,update,delete on public.academy_moderation_restrictions to authenticated;
grant select,insert,update on public.academy_moderation_appeals to authenticated;
grant select,insert,update on public.academy_discussion_reports to authenticated;