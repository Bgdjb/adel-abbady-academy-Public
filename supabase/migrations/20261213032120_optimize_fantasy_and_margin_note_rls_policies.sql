-- Remove the duplicate index; the original index already covers the same columns.
drop index if exists public.academy_weekly_reports_student_week_idx;

-- Keep authorization expressions stable per statement instead of per row.
drop policy if exists fantasy_adjustments_admin_read on public.academy_fantasy_adjustments;
create policy fantasy_adjustments_admin_read on public.academy_fantasy_adjustments
for select to authenticated
using (
  private.current_academy_role() = any (array['admin','teacher']::text[])
  or student_id = (select auth.uid())
);

drop policy if exists fantasy_adjustments_admin_write on public.academy_fantasy_adjustments;
create policy fantasy_adjustments_admin_write on public.academy_fantasy_adjustments
for insert to authenticated
with check (
  private.current_academy_role() = 'admin'
  and created_by = (select auth.uid())
);

-- Split ALL policies so the SELECT policy is not duplicated.
drop policy if exists fantasy_featured_admin_write on public.academy_fantasy_featured;
create policy fantasy_featured_admin_insert on public.academy_fantasy_featured
for insert to authenticated
with check (private.current_academy_role()='admin' and created_by=(select auth.uid()));
create policy fantasy_featured_admin_update on public.academy_fantasy_featured
for update to authenticated
using (private.current_academy_role()='admin')
with check (private.current_academy_role()='admin' and created_by=(select auth.uid()));
create policy fantasy_featured_admin_delete on public.academy_fantasy_featured
for delete to authenticated
using (private.current_academy_role()='admin');

drop policy if exists fantasy_featured_read on public.academy_fantasy_featured;
create policy fantasy_featured_read on public.academy_fantasy_featured
for select to authenticated
using (
  private.current_academy_role() = any (array['admin','teacher']::text[])
  or student_id = (select auth.uid())
);

drop policy if exists fantasy_seasons_admin_write on public.academy_fantasy_seasons;
create policy fantasy_seasons_admin_insert on public.academy_fantasy_seasons
for insert to authenticated with check (private.current_academy_role()='admin');
create policy fantasy_seasons_admin_update on public.academy_fantasy_seasons
for update to authenticated using (private.current_academy_role()='admin')
with check (private.current_academy_role()='admin');
create policy fantasy_seasons_admin_delete on public.academy_fantasy_seasons
for delete to authenticated using (private.current_academy_role()='admin');

-- Merge student and staff insert rules into one explicit policy.
drop policy if exists margin_notes_staff_add on public.academy_margin_notes;
drop policy if exists margin_notes_student_add on public.academy_margin_notes;
create policy margin_notes_insert_authorized on public.academy_margin_notes
for insert to authenticated
with check (
  (
    student_id=(select auth.uid())
    and created_by=(select auth.uid())
    and visible_to_student=true
  )
  or (
    private.current_academy_role() = any (array['admin','teacher']::text[])
    and created_by=(select auth.uid())
    and private.can_access_academy_student(student_id)
  )
);

