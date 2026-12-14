create or replace function private.create_academy_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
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
begin
  requested := coalesce(new.raw_user_meta_data ->> 'requested_role', 'student');
  if requested not in ('student','teacher','parent') then requested := 'student'; end if;
  display_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1), 'Learner');
  student_phone := nullif(trim(new.raw_user_meta_data ->> 'phone'), '');
  guardian_phone := nullif(trim(new.raw_user_meta_data ->> 'parent_phone'), '');
  grade := nullif(trim(new.raw_user_meta_data ->> 'grade_level'), '');
  selected_gender := case when new.raw_user_meta_data ->> 'gender' in ('male','female') then new.raw_user_meta_data ->> 'gender' else null end;
  initial_status := case when requested = 'teacher' then 'pending' else 'active' end;
  initial_role := case when requested = 'parent' then 'parent' else 'student' end;
  insert into public.academy_profiles
    (id, full_name, phone, parent_phone, grade_level, gender, academy_role, requested_role, account_status)
  values
    (new.id, display_name, student_phone, guardian_phone, grade, selected_gender, initial_role, requested, initial_status)
  on conflict (id) do update
  set full_name = excluded.full_name,
      phone = coalesce(excluded.phone, public.academy_profiles.phone),
      parent_phone = coalesce(excluded.parent_phone, public.academy_profiles.parent_phone),
      grade_level = coalesce(excluded.grade_level, public.academy_profiles.grade_level),
      gender = coalesce(excluded.gender, public.academy_profiles.gender);
  return new;
end;
$function$;
revoke all on function private.create_academy_profile_for_auth_user() from public, anon, authenticated;
update public.academy_profiles p
set phone = coalesce(nullif(trim(u.raw_user_meta_data ->> 'phone'), ''), p.phone),
    parent_phone = coalesce(nullif(trim(u.raw_user_meta_data ->> 'parent_phone'), ''), p.parent_phone),
    grade_level = coalesce(nullif(trim(u.raw_user_meta_data ->> 'grade_level'), ''), p.grade_level),
    gender = coalesce(case when u.raw_user_meta_data ->> 'gender' in ('male','female') then u.raw_user_meta_data ->> 'gender' end, p.gender)
from auth.users u
where u.id = p.id
  and ((p.phone is null and nullif(trim(u.raw_user_meta_data ->> 'phone'), '') is not null)
    or (p.parent_phone is null and nullif(trim(u.raw_user_meta_data ->> 'parent_phone'), '') is not null)
    or (p.grade_level is null and nullif(trim(u.raw_user_meta_data ->> 'grade_level'), '') is not null)
    or (p.gender is null and u.raw_user_meta_data ->> 'gender' in ('male','female')));
