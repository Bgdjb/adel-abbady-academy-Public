alter table public.academy_profiles add column if not exists grade_level text;

comment on column public.academy_profiles.grade_level is 'Student educational stage and grade selected during signup; used to target published learning content.';

create index if not exists academy_profiles_grade_level_idx on public.academy_profiles (grade_level) where academy_role = 'student';
