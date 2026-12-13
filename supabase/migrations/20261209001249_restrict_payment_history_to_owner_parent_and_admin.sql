
drop policy if exists academy_payments_read_related on public.academy_payments;
create policy academy_payments_read_related on public.academy_payments
for select to authenticated using (
 private.current_academy_role()='admin'
 or student_id=(select auth.uid())
 or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=academy_payments.student_id and p.approved=true)
);

