alter table public.lessons add column if not exists quality_sources jsonb not null default '[]'::jsonb;
