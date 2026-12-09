-- Course pricing for the academy catalog.
-- Safe to run more than once.
alter table public.courses
  add column if not exists price_egp numeric(10,2) not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'courses_price_egp_nonnegative'
      and conrelid = 'public.courses'::regclass
  ) then
    alter table public.courses
      add constraint courses_price_egp_nonnegative check (price_egp >= 0);
  end if;
end $$;

comment on column public.courses.price_egp is
  'Teacher-controlled course price in EGP. Zero means free.';
