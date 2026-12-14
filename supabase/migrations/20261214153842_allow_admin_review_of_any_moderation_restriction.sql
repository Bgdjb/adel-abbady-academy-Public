drop policy if exists moderation_restrictions_admin_update on public.academy_moderation_restrictions;
create policy moderation_restrictions_admin_update
on public.academy_moderation_restrictions
for update to authenticated
using (private.current_academy_role()='admin')
with check (private.current_academy_role()='admin');