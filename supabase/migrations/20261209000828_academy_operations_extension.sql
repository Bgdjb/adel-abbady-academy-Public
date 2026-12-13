
create table if not exists public.academy_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 2 and 120),
  description text,
  teacher_id uuid not null references auth.users(id) on delete restrict,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_group_members (
  group_id uuid not null references public.academy_groups(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  added_by uuid not null references auth.users(id) on delete restrict,
  joined_at timestamptz not null default now(),
  primary key (group_id, student_id)
);
create table if not exists public.academy_payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'EGP' check (currency ~ '^[A-Z]{3}$'),
  payment_method text not null check (payment_method in ('cash','instapay','bank_transfer','other')),
  status text not null default 'pending' check (status in ('pending','paid','partial','waived')),
  reference text,
  note text,
  paid_at timestamptz,
  recorded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
create table if not exists public.academy_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 2 and 180),
  body text not null check (length(btrim(body)) between 2 and 10000),
  audience text not null default 'all' check (audience in ('all','student','teacher','parent')),
  published boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.academy_certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete restrict,
  course_id uuid references public.courses(id) on delete set null,
  title text not null check (length(btrim(title)) between 2 and 180),
  certificate_code text not null unique,
  issued_by uuid not null references auth.users(id) on delete restrict,
  issued_at timestamptz not null default now()
);
create index if not exists academy_groups_teacher_idx on public.academy_groups(teacher_id, created_at desc);
create index if not exists academy_group_members_student_idx on public.academy_group_members(student_id);
create index if not exists academy_payments_student_idx on public.academy_payments(student_id, created_at desc);
create index if not exists academy_payments_status_idx on public.academy_payments(status, created_at desc);
create index if not exists academy_announcements_published_idx on public.academy_announcements(published, published_at desc);
create index if not exists academy_certificates_student_idx on public.academy_certificates(student_id, issued_at desc);

create or replace function private.can_access_academy_group(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select (select auth.uid()) is not null and (
    private.current_academy_role() = 'admin'
    or exists (select 1 from public.academy_groups g where g.id = p_group_id and g.teacher_id = (select auth.uid()))
    or exists (select 1 from public.academy_group_members gm where gm.group_id = p_group_id and gm.student_id = (select auth.uid()))
    or exists (
      select 1
      from public.academy_group_members gm
      join public.parent_student_links pl on pl.student_id = gm.student_id
      where gm.group_id = p_group_id and pl.parent_id = (select auth.uid()) and pl.approved = true
    )
  );
$$;
create or replace function private.can_manage_academy_group(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, private, pg_temp
as $$
  select (select auth.uid()) is not null and (
    private.current_academy_role() = 'admin'
    or exists (select 1 from public.academy_groups g where g.id = p_group_id and g.teacher_id = (select auth.uid()))
  );
$$;
revoke all on function private.can_access_academy_group(uuid) from public, anon;
revoke all on function private.can_manage_academy_group(uuid) from public, anon;
grant execute on function private.can_access_academy_group(uuid) to authenticated;
grant execute on function private.can_manage_academy_group(uuid) to authenticated;

alter table public.academy_groups enable row level security;
alter table public.academy_group_members enable row level security;
alter table public.academy_payments enable row level security;
alter table public.academy_announcements enable row level security;
alter table public.academy_certificates enable row level security;

drop policy if exists academy_groups_read_related on public.academy_groups;
create policy academy_groups_read_related on public.academy_groups
for select to authenticated using (private.can_access_academy_group(id));
drop policy if exists academy_groups_staff_insert on public.academy_groups;
create policy academy_groups_staff_insert on public.academy_groups
for insert to authenticated with check (
  private.current_academy_role() in ('admin','teacher')
  and created_by = (select auth.uid())
  and (private.current_academy_role() = 'admin' or teacher_id = (select auth.uid()))
);
drop policy if exists academy_groups_staff_update on public.academy_groups;
create policy academy_groups_staff_update on public.academy_groups
for update to authenticated using (private.can_manage_academy_group(id))
with check (private.can_manage_academy_group(id));
drop policy if exists academy_groups_admin_delete on public.academy_groups;
create policy academy_groups_admin_delete on public.academy_groups
for delete to authenticated using (private.current_academy_role() = 'admin');

drop policy if exists academy_group_members_read_related on public.academy_group_members;
create policy academy_group_members_read_related on public.academy_group_members
for select to authenticated using (private.can_access_academy_group(group_id));
drop policy if exists academy_group_members_staff_insert on public.academy_group_members;
create policy academy_group_members_staff_insert on public.academy_group_members
for insert to authenticated with check (
  private.can_manage_academy_group(group_id) and added_by = (select auth.uid())
);
drop policy if exists academy_group_members_staff_delete on public.academy_group_members;
create policy academy_group_members_staff_delete on public.academy_group_members
for delete to authenticated using (private.can_manage_academy_group(group_id));

drop policy if exists academy_payments_read_related on public.academy_payments;
create policy academy_payments_read_related on public.academy_payments
for select to authenticated using (
  private.current_academy_role() in ('admin','teacher')
  or student_id = (select auth.uid())
  or exists (select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=academy_payments.student_id and p.approved=true)
);
drop policy if exists academy_payments_staff_insert on public.academy_payments;
create policy academy_payments_staff_insert on public.academy_payments
for insert to authenticated with check (
  private.current_academy_role() in ('admin','teacher')
  and recorded_by = (select auth.uid())
);
drop policy if exists academy_payments_admin_update on public.academy_payments;
create policy academy_payments_admin_update on public.academy_payments
for update to authenticated using (private.current_academy_role()='admin')
with check (private.current_academy_role()='admin');
drop policy if exists academy_payments_admin_delete on public.academy_payments;
create policy academy_payments_admin_delete on public.academy_payments
for delete to authenticated using (private.current_academy_role()='admin');

drop policy if exists academy_announcements_public_read on public.academy_announcements;
create policy academy_announcements_public_read on public.academy_announcements
for select to anon, authenticated using (
  published = true and (
    audience = 'all'
    or (select auth.uid()) is not null and audience = private.current_academy_role()
  )
);
drop policy if exists academy_announcements_staff_manage on public.academy_announcements;
create policy academy_announcements_staff_manage on public.academy_announcements
for all to authenticated using (private.current_academy_role() in ('admin','teacher'))
with check (
  private.current_academy_role() in ('admin','teacher')
  and created_by = (select auth.uid())
);

drop policy if exists academy_certificates_read_related on public.academy_certificates;
create policy academy_certificates_read_related on public.academy_certificates
for select to authenticated using (
  private.current_academy_role() in ('admin','teacher')
  or student_id = (select auth.uid())
  or exists (select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=academy_certificates.student_id and p.approved=true)
);
drop policy if exists academy_certificates_staff_insert on public.academy_certificates;
create policy academy_certificates_staff_insert on public.academy_certificates
for insert to authenticated with check (
  private.current_academy_role() in ('admin','teacher')
  and issued_by = (select auth.uid())
);
drop policy if exists academy_certificates_admin_delete on public.academy_certificates;
create policy academy_certificates_admin_delete on public.academy_certificates
for delete to authenticated using (private.current_academy_role()='admin');

grant select, insert, update, delete on public.academy_groups to authenticated;
grant select, insert, delete on public.academy_group_members to authenticated;
grant select, insert, update, delete on public.academy_payments to authenticated;
grant select, insert, update, delete on public.academy_announcements to authenticated;
grant select, insert, delete on public.academy_certificates to authenticated;
grant select on public.academy_announcements to anon;

