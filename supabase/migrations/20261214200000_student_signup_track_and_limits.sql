alter table public.academy_profiles add column if not exists academic_track text;
alter table public.academy_profiles drop constraint if exists academy_profiles_academic_track_check;
alter table public.academy_profiles add constraint academy_profiles_academic_track_check
  check (academic_track is null or academic_track in ('science','literature','science_biology','science_math'));

create table if not exists public.academy_signup_attempts (
  id bigint generated always as identity primary key,
  phone_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
alter table public.academy_signup_attempts enable row level security;
revoke all on public.academy_signup_attempts from anon, authenticated;
create index if not exists academy_signup_attempts_phone_created_idx on public.academy_signup_attempts (phone_hash, created_at desc);
create index if not exists academy_signup_attempts_ip_created_idx on public.academy_signup_attempts (ip_hash, created_at desc);

create or replace function private.create_academy_profile_for_auth_user()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare
  requested text;
  display_name text;
  initial_status text;
  initial_role text;
  student_phone text;
  guardian_phone text;
  grade text;
  selected_gender text;
  selected_track text;
begin
  requested := coalesce(new.raw_user_meta_data ->> 'requested_role', 'student');
  if requested not in ('student','teacher','parent') then requested := 'student'; end if;
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1), 'Learner');
  student_phone := nullif(trim(new.raw_user_meta_data ->> 'phone'), '');
  guardian_phone := nullif(trim(new.raw_user_meta_data ->> 'parent_phone'), '');
  grade := nullif(trim(new.raw_user_meta_data ->> 'grade_level'), '');
  selected_gender := case when new.raw_user_meta_data ->> 'gender' in ('male','female') then new.raw_user_meta_data ->> 'gender' else null end;
  selected_track := case when new.raw_user_meta_data ->> 'academic_track' in ('science','literature','science_biology','science_math') then new.raw_user_meta_data ->> 'academic_track' else null end;
  initial_status := case when requested = 'teacher' then 'pending' else 'active' end;
  initial_role := case when requested = 'parent' then 'parent' else 'student' end;
  insert into public.academy_profiles
    (id, full_name, phone, parent_phone, grade_level, gender, academic_track, academy_role, requested_role, account_status)
  values
    (new.id, display_name, student_phone, guardian_phone, grade, selected_gender, selected_track, initial_role, requested, initial_status)
  on conflict (id) do update
  set full_name = excluded.full_name,
      phone = coalesce(excluded.phone, public.academy_profiles.phone),
      parent_phone = coalesce(excluded.parent_phone, public.academy_profiles.parent_phone),
      grade_level = coalesce(excluded.grade_level, public.academy_profiles.grade_level),
      gender = coalesce(excluded.gender, public.academy_profiles.gender),
      academic_track = coalesce(excluded.academic_track, public.academy_profiles.academic_track);
  return new;
end;
$function$;
revoke all on function private.create_academy_profile_for_auth_user() from public, anon, authenticated;
