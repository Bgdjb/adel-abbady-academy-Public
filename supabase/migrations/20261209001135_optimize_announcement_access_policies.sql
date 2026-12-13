
drop policy if exists academy_announcements_public_read on public.academy_announcements;
create policy academy_announcements_audience_read on public.academy_announcements
for select to anon, authenticated using (
  published = true and (
    audience = 'all'
    or ((select auth.uid()) is not null and audience = private.current_academy_role())
  )
  or (select auth.uid()) is not null and private.current_academy_role() in ('admin','teacher')
);
drop policy if exists academy_announcements_staff_manage on public.academy_announcements;
create policy academy_announcements_staff_insert on public.academy_announcements
for insert to authenticated with check (
  private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid())
);
create policy academy_announcements_staff_update on public.academy_announcements
for update to authenticated using (
  private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid())
) with check (
  private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid())
);
create policy academy_announcements_staff_delete on public.academy_announcements
for delete to authenticated using (
  private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid())
);

