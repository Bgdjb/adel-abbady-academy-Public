-- Scheduled course discounts. All amounts are stored in EGP.
alter table public.courses
  add column if not exists sale_price_egp numeric(10,2),
  add column if not exists sale_starts_at timestamptz,
  add column if not exists sale_ends_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'courses_sale_price_nonnegative') then
    alter table public.courses add constraint courses_sale_price_nonnegative
      check (sale_price_egp is null or sale_price_egp >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'courses_sale_price_not_above_regular') then
    alter table public.courses add constraint courses_sale_price_not_above_regular
      check (sale_price_egp is null or sale_price_egp <= coalesce(price_egp, 0));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'courses_sale_window_valid') then
    alter table public.courses add constraint courses_sale_window_valid
      check (sale_starts_at is null or sale_ends_at is null or sale_starts_at < sale_ends_at);
  end if;
end $$;

create index if not exists courses_active_sale_window_idx
  on public.courses (sale_starts_at, sale_ends_at)
  where sale_price_egp is not null;
