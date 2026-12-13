
-- ADEL ABBADY ENGLISH ACADEMY: initial secure schema
create extension if not exists pgcrypto;

create table public.academy_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_path text,
  academy_role text not null default 'student' check (academy_role in ('admin','teacher','student','parent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  grade_level text,
  cefr_level text,
  cover_path text,
  published boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.course_units(id) on delete cascade,
  title text not null,
  lesson_type text not null default 'video' check (lesson_type in ('video','text','audio','live','file')),
  content text,
  media_path text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.course_resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  title text not null,
  resource_type text not null default 'pdf' check (resource_type in ('pdf','audio','image','document','link')),
  storage_path text,
  external_url text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (storage_path is not null or external_url is not null)
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  enrolled_by uuid references auth.users(id),
  status text not null default 'active' check (status in ('active','completed','paused')),
  enrolled_at timestamptz not null default now(),
  unique(course_id, student_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  instructions text,
  due_at timestamptz,
  max_score numeric(8,2) not null default 100 check (max_score > 0),
  published boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  answer_text text,
  file_path text,
  score numeric(8,2),
  teacher_feedback text,
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  unique(assignment_id, student_id),
  check (score is null or score >= 0)
);

create table public.question_bank (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  skill text not null check (skill in ('grammar','vocabulary','reading','writing','listening','speaking')),
  question_type text not null check (question_type in ('mcq','true_false','short_answer','fill_blank','matching')),
  prompt text not null,
  options jsonb,
  answer_key jsonb,
  explanation text,
  difficulty smallint not null default 2 check (difficulty between 1 and 5),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  title text not null,
  answers jsonb not null default '{}'::jsonb,
  score numeric(8,2),
  max_score numeric(8,2),
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  group_label text,
  session_at timestamptz not null default now(),
  status text not null check (status in ('present','absent','late','excused')),
  notes text,
  recorded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  relationship text,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique(parent_id, student_id),
  check(parent_id <> student_id)
);

create table public.skill_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  skill text not null check (skill in ('grammar','vocabulary','reading','writing','listening','speaking')),
  mastery_percent numeric(5,2) not null default 0 check (mastery_percent between 0 and 100),
  updated_at timestamptz not null default now(),
  unique(student_id, skill)
);

create table public.academy_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  notification_type text not null default 'general',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index courses_published_idx on public.courses(published);
create index course_units_course_idx on public.course_units(course_id, sort_order);
create index lessons_unit_idx on public.lessons(unit_id, sort_order);
create index enrollments_student_idx on public.enrollments(student_id);
create index assignments_course_idx on public.assignments(course_id, due_at);
create index submissions_student_idx on public.submissions(student_id);
create index attendance_student_date_idx on public.attendance(student_id, session_at desc);
create index parent_links_parent_idx on public.parent_student_links(parent_id) where approved;
create index skill_progress_student_idx on public.skill_progress(student_id);

-- Expose the API tables explicitly; new projects no longer expose tables by default.
grant select, insert, update, delete on public.academy_profiles, public.courses, public.course_units, public.lessons, public.course_resources, public.enrollments, public.assignments, public.submissions, public.question_bank, public.quiz_attempts, public.attendance, public.parent_student_links, public.skill_progress, public.academy_notifications to authenticated;
grant select on public.courses, public.course_units, public.lessons, public.course_resources, public.assignments to anon;

alter table public.academy_profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_units enable row level security;
alter table public.lessons enable row level security;
alter table public.course_resources enable row level security;
alter table public.enrollments enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.question_bank enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.attendance enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.skill_progress enable row level security;
alter table public.academy_notifications enable row level security;

-- Authorization uses trusted app_metadata claims, never user-editable user_metadata.
create policy "profiles_read_self_or_staff" on public.academy_profiles for select to authenticated
using (id = (select auth.uid()) or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "profiles_insert_self_student" on public.academy_profiles for insert to authenticated
with check (id = (select auth.uid()) and academy_role = 'student');
create policy "profiles_update_own_non_role_fields" on public.academy_profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));
revoke update on public.academy_profiles from authenticated;
grant update (full_name, phone, avatar_path, updated_at) on public.academy_profiles to authenticated;

create policy "courses_read_published_or_staff" on public.courses for select to anon, authenticated
using (published = true or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "courses_staff_insert" on public.courses for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher') and created_by = (select auth.uid()));
create policy "courses_staff_update" on public.courses for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "courses_admin_delete" on public.courses for delete to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') = 'admin');

create policy "units_read_published_or_staff" on public.course_units for select to anon, authenticated
using (exists(select 1 from public.courses c where c.id = course_id and (c.published = true or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))));
create policy "units_staff_manage" on public.course_units for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "lessons_read_published_or_staff" on public.lessons for select to anon, authenticated
using (published = true and exists(select 1 from public.course_units u join public.courses c on c.id=u.course_id where u.id=unit_id and c.published=true)
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "lessons_staff_manage" on public.lessons for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "resources_read_published" on public.course_resources for select to authenticated
using (exists(select 1 from public.courses c where c.id=course_id and c.published=true)
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "resources_staff_manage" on public.course_resources for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "enrollments_read_related" on public.enrollments for select to authenticated
using (student_id=(select auth.uid())
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=enrollments.student_id and p.approved=true));
create policy "enrollments_staff_manage" on public.enrollments for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "assignments_read_published_or_staff" on public.assignments for select to authenticated
using (published=true or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "assignments_staff_manage" on public.assignments for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "submissions_student_insert_own" on public.submissions for insert to authenticated
with check (student_id=(select auth.uid()) and score is null and teacher_feedback is null);
create policy "submissions_student_read_own_or_staff_or_parent" on public.submissions for select to authenticated
using (student_id=(select auth.uid())
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=submissions.student_id and p.approved=true));
create policy "submissions_student_update_own_ungraded" on public.submissions for update to authenticated
using (student_id=(select auth.uid()) and score is null)
with check (student_id=(select auth.uid()) and score is null and teacher_feedback is null);
create policy "submissions_staff_grade" on public.submissions for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "question_bank_staff_only" on public.question_bank for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "quiz_attempts_read_related" on public.quiz_attempts for select to authenticated
using (student_id=(select auth.uid())
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=quiz_attempts.student_id and p.approved=true));
create policy "quiz_attempts_insert_own" on public.quiz_attempts for insert to authenticated
with check (student_id=(select auth.uid()));
create policy "quiz_attempts_update_own" on public.quiz_attempts for update to authenticated
using (student_id=(select auth.uid()))
with check (student_id=(select auth.uid()));

create policy "attendance_read_related" on public.attendance for select to authenticated
using (student_id=(select auth.uid())
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=attendance.student_id and p.approved=true));
create policy "attendance_staff_manage" on public.attendance for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher') and recorded_by=(select auth.uid()));

create policy "parent_links_read_related" on public.parent_student_links for select to authenticated
using (parent_id=(select auth.uid()) or student_id=(select auth.uid()) or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "parent_links_staff_manage" on public.parent_student_links for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "skill_progress_read_related" on public.skill_progress for select to authenticated
using (student_id=(select auth.uid())
or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')
or exists(select 1 from public.parent_student_links p where p.parent_id=(select auth.uid()) and p.student_id=skill_progress.student_id and p.approved=true));
create policy "skill_progress_staff_manage" on public.skill_progress for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

create policy "notifications_read_own" on public.academy_notifications for select to authenticated
using (user_id=(select auth.uid()));
create policy "notifications_update_own" on public.academy_notifications for update to authenticated
using (user_id=(select auth.uid()))
with check (user_id=(select auth.uid()));
create policy "notifications_staff_insert" on public.academy_notifications for insert to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));

-- Private storage buckets. Uploads are segregated by the uploader's UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
('academy-assets','academy-assets',false,104857600,array['application/pdf','image/jpeg','image/png','image/webp','audio/mpeg','audio/mp4','video/mp4','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
('student-submissions','student-submissions',false,52428800,array['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy "academy_assets_staff_read" on storage.objects for select to authenticated
using (bucket_id='academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "academy_assets_staff_insert" on storage.objects for insert to authenticated
with check (bucket_id='academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "academy_assets_staff_update" on storage.objects for update to authenticated
using (bucket_id='academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'))
with check (bucket_id='academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher'));
create policy "academy_assets_admin_delete" on storage.objects for delete to authenticated
using (bucket_id='academy-assets' and (auth.jwt() -> 'app_metadata' ->> 'academy_role')='admin');

create policy "submissions_own_or_staff_read" on storage.objects for select to authenticated
using (bucket_id='student-submissions' and ((storage.foldername(name))[1]=(select auth.uid())::text or (auth.jwt() -> 'app_metadata' ->> 'academy_role') in ('admin','teacher')));
create policy "submissions_own_insert" on storage.objects for insert to authenticated
with check (bucket_id='student-submissions' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "submissions_own_update" on storage.objects for update to authenticated
using (bucket_id='student-submissions' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='student-submissions' and (storage.foldername(name))[1]=(select auth.uid())::text);

