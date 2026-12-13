-- Allow anonymous visitors to evaluate role-aware RLS policies safely.
-- The helper is SECURITY DEFINER and returns NULL when auth.uid() is NULL.
-- The private schema is not exposed through PostgREST; this only permits policy evaluation.
grant usage on schema private to anon;
grant execute on function private.current_academy_role() to anon;

