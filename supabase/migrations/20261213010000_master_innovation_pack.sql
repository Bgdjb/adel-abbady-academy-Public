-- Master Innovation Pack: durable learning, teacher feedback, parent trust and auditability.
-- Existing quiz delivery, server grading, groups, profiles, parent links and mistake remediation remain intact.
create or replace function private.can_access_academy_student(p_student_id uuid)
returns boolean language sql stable security definer
set search_path=public,private,pg_temp as $$
 select (select auth.uid()) is not null and (
   private.current_academy_role()='admin'
   or p_student_id=(select auth.uid())
   or exists(select 1 from public.parent_student_links pl
      where pl.parent_id=(select auth.uid()) and pl.student_id=p_student_id and pl.approved=true)
   or exists(select 1 from public.academy_group_members gm
      join public.academy_groups g on g.id=gm.group_id
      where gm.student_id=p_student_id and g.teacher_id=(select auth.uid()))
 );
$$;
revoke all on function private.can_access_academy_student(uuid) from public,anon;
grant execute on function private.can_access_academy_student(uuid) to authenticated;

create table if not exists public.academy_mistake_vault (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 question_id uuid references public.question_bank(id) on delete set null,
 skill text not null default 'grammar',
 error_type text not null default 'other',
 incorrect_text text not null,
 corrected_text text not null,
 explanation text not null default '',
 source text not null default 'teacher',
 occurrence_count integer not null default 1 check(occurrence_count>0),
 mastery_status text not null default 'needs_review' check(mastery_status in ('needs_review','learning','mastered')),
 last_seen_at timestamptz not null default now(),
 next_review_at timestamptz not null default now(),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists academy_mistake_vault_student_due_idx on public.academy_mistake_vault(student_id,next_review_at);
create index if not exists academy_mistake_vault_skill_idx on public.academy_mistake_vault(student_id,skill,mastery_status);

create table if not exists public.academy_spaced_reviews (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 mistake_id uuid references public.academy_mistake_vault(id) on delete cascade,
 prompt text not null,
 answer text not null,
 explanation text not null default '',
 skill text not null default 'vocabulary',
 interval_days integer not null default 1 check(interval_days between 0 and 365),
 ease_factor numeric(4,2) not null default 2.50 check(ease_factor between 1.30 and 4.00),
 repetitions integer not null default 0 check(repetitions>=0),
 due_at timestamptz not null default now(),
 last_reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists academy_spaced_reviews_due_idx on public.academy_spaced_reviews(student_id,due_at);

create table if not exists public.academy_margin_notes (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 created_by uuid not null references auth.users(id) on delete restrict,
 body text not null check(char_length(body) between 2 and 4000),
 skill text not null default 'general',
 linked_rule text,
 voice_url text,
 visible_to_student boolean not null default true,
 created_at timestamptz not null default now()
);
create index if not exists academy_margin_notes_student_idx on public.academy_margin_notes(student_id,created_at desc);

create table if not exists public.academy_skill_progress (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 skill text not null check(skill in ('grammar','vocabulary','reading','listening','writing','speaking')),
 mastery integer not null default 0 check(mastery between 0 and 100),
 evidence jsonb not null default '[]'::jsonb,
 updated_by uuid references auth.users(id) on delete set null,
 updated_at timestamptz not null default now(),
 unique(student_id,skill)
);

create table if not exists public.academy_feedback_templates (
 id uuid primary key default gen_random_uuid(),
 created_by uuid not null references auth.users(id) on delete cascade,
 title text not null check(char_length(title) between 2 and 100),
 body text not null check(char_length(body) between 2 and 2000),
 skill text not null default 'general',
 active boolean not null default true,
 created_at timestamptz not null default now()
);

create table if not exists public.academy_weekly_reports (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete restrict,
 week_start date not null,
 strengths text not null default '',
 focus_areas text not null default '',
 parent_summary text not null default '',
 teacher_message text not null default '',
 status text not null default 'draft' check(status in ('draft','approved','sent')),
 approved_at timestamptz,
 sent_at timestamptz,
 created_at timestamptz not null default now(),
 unique(student_id,week_start)
);
create index if not exists academy_weekly_reports_student_idx on public.academy_weekly_reports(student_id,week_start desc);

create table if not exists public.academy_calendar_events (
 id uuid primary key default gen_random_uuid(),
 created_by uuid not null references auth.users(id) on delete cascade,
 title text not null check(char_length(title) between 2 and 180),
 details text not null default '',
 event_type text not null default 'lesson' check(event_type in ('lesson','exam','homework','review','meeting','other')),
 starts_at timestamptz not null,
 ends_at timestamptz,
 audience text not null default 'all' check(audience in ('all','student','teacher','parent')),
 group_id uuid references public.academy_groups(id) on delete cascade,
 created_at timestamptz not null default now(),
 check(ends_at is null or ends_at>=starts_at)
);
create index if not exists academy_calendar_events_starts_idx on public.academy_calendar_events(starts_at);

create table if not exists public.academy_study_plans (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 created_by uuid references auth.users(id) on delete set null,
 title text not null default '14-day improvement plan',
 starts_on date not null default current_date,
 plan jsonb not null default '[]'::jsonb,
 status text not null default 'active' check(status in ('active','completed','paused')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists academy_study_plans_student_idx on public.academy_study_plans(student_id,created_at desc);

create table if not exists public.academy_voice_submissions (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references auth.users(id) on delete cascade,
 assignment_id uuid references public.assignments(id) on delete set null,
 storage_path text not null,
 transcript text,
 teacher_feedback text,
 status text not null default 'submitted' check(status in ('submitted','reviewed','returned')),
 submitted_at timestamptz not null default now(),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz
);

create table if not exists public.academy_question_import_jobs (
 id uuid primary key default gen_random_uuid(),
 created_by uuid not null references auth.users(id) on delete cascade,
 source_name text not null,
 storage_path text not null,
 status text not null default 'uploaded' check(status in ('uploaded','processing','needs_review','approved','failed')),
 extracted_questions jsonb not null default '[]'::jsonb,
 reviewer_notes text,
 reviewed_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.academy_learning_stories (
 id uuid primary key default gen_random_uuid(),
 student_id uuid references auth.users(id) on delete set null,
 title text not null check(char_length(title) between 2 and 180),
 story text not null check(char_length(story) between 20 and 5000),
 display_name text not null,
 consent_confirmed boolean not null default false,
 published boolean not null default false,
 approved_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 check(published=false or consent_confirmed=true)
);

create table if not exists public.academy_audit_log (
 id bigint generated always as identity primary key,
 actor_id uuid references auth.users(id) on delete set null,
 action text not null,
 entity_type text not null,
 entity_id text,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists academy_audit_log_created_idx on public.academy_audit_log(created_at desc);

-- Seed the academy's Egyptian-Arabic learner error library; staff can expand it from real classroom evidence.
create table if not exists public.academy_error_library (
 id uuid primary key default gen_random_uuid(),
 level text not null default 'A2',
 skill text not null default 'grammar',
 incorrect_text text not null unique,
 corrected_text text not null,
 explanation text not null,
 contrast_note text not null default '',
 active boolean not null default true,
 created_at timestamptz not null default now()
);
insert into public.academy_error_library(level,skill,incorrect_text,corrected_text,explanation,contrast_note) values
 ('A2','grammar','I am agree.','I agree.','Agree is a verb, so it does not take am in this sentence.','لا نستخدم am قبل الفعل agree.'),
 ('A2','grammar','I have 17 years.','I am 17 years old.','Age is expressed with be in English.','العمر يُعبّر عنه بالفعل be وليس have.'),
 ('A2','grammar','He go to school.','He goes to school.','In the present simple, add -s or -es with he, she and it.','مع he/she/it نضيف s للفعل في المضارع البسيط.'),
 ('A2','grammar','She don’t like tea.','She doesn’t like tea.','Use doesn’t with he, she and it.','نستخدم doesn’t مع المفرد الغائب.'),
 ('B1','grammar','I look forward to meet you.','I look forward to meeting you.','The preposition to is followed by a noun or gerund here.','to هنا حرف جر وبعده gerund.'),
 ('B1','grammar','Despite of the rain, we went out.','Despite the rain, we went out.','Despite is not followed by of.','لا نضيف of بعد despite.')
on conflict(incorrect_text) do nothing;

alter table public.academy_mistake_vault enable row level security;
alter table public.academy_spaced_reviews enable row level security;
alter table public.academy_margin_notes enable row level security;
alter table public.academy_skill_progress enable row level security;
alter table public.academy_feedback_templates enable row level security;
alter table public.academy_weekly_reports enable row level security;
alter table public.academy_calendar_events enable row level security;
alter table public.academy_study_plans enable row level security;
alter table public.academy_voice_submissions enable row level security;
alter table public.academy_question_import_jobs enable row level security;
alter table public.academy_learning_stories enable row level security;
alter table public.academy_audit_log enable row level security;
alter table public.academy_error_library enable row level security;

create policy mistake_vault_read_related on public.academy_mistake_vault for select to authenticated using (private.can_access_academy_student(student_id));
create policy mistake_vault_student_add on public.academy_mistake_vault for insert to authenticated with check (student_id=(select auth.uid()) or (private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()) and private.can_access_academy_student(student_id)));
create policy mistake_vault_update_related on public.academy_mistake_vault for update to authenticated using (private.can_access_academy_student(student_id)) with check (private.can_access_academy_student(student_id));
create policy mistake_vault_delete_staff on public.academy_mistake_vault for delete to authenticated using (private.current_academy_role()='admin' or created_by=(select auth.uid()));

create policy spaced_reviews_owner_all on public.academy_spaced_reviews for all to authenticated using(student_id=(select auth.uid())) with check(student_id=(select auth.uid()));
create policy margin_notes_read_related on public.academy_margin_notes for select to authenticated using (private.can_access_academy_student(student_id) and (visible_to_student or created_by=(select auth.uid()) or private.current_academy_role()='admin'));
create policy margin_notes_staff_add on public.academy_margin_notes for insert to authenticated with check (private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()) and private.can_access_academy_student(student_id));
create policy margin_notes_author_update on public.academy_margin_notes for update to authenticated using(created_by=(select auth.uid()) or private.current_academy_role()='admin') with check(created_by=(select auth.uid()) or private.current_academy_role()='admin');

create policy skill_progress_read_related on public.academy_skill_progress for select to authenticated using(private.can_access_academy_student(student_id));
create policy skill_progress_staff_manage on public.academy_skill_progress for all to authenticated using(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id)) with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id));

create policy feedback_templates_staff_all on public.academy_feedback_templates for all to authenticated using(created_by=(select auth.uid()) or private.current_academy_role()='admin') with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()));
create policy weekly_reports_read_related on public.academy_weekly_reports for select to authenticated using(private.can_access_academy_student(student_id));
create policy weekly_reports_staff_insert on public.academy_weekly_reports for insert to authenticated with check(private.current_academy_role() in ('admin','teacher') and author_id=(select auth.uid()) and private.can_access_academy_student(student_id));
create policy weekly_reports_staff_update on public.academy_weekly_reports for update to authenticated using(private.current_academy_role() in ('admin','teacher') and (author_id=(select auth.uid()) or private.current_academy_role()='admin')) with check(private.current_academy_role() in ('admin','teacher'));

create policy calendar_read_authenticated on public.academy_calendar_events for select to authenticated using(audience='all' or audience=private.current_academy_role() or group_id is not null and private.can_access_academy_group(group_id));
create policy calendar_staff_manage on public.academy_calendar_events for all to authenticated using(private.current_academy_role() in ('admin','teacher')) with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()));
create policy study_plans_read_related on public.academy_study_plans for select to authenticated using(private.can_access_academy_student(student_id));
create policy study_plans_staff_manage on public.academy_study_plans for all to authenticated using(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id)) with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id));
create policy voice_submissions_read_related on public.academy_voice_submissions for select to authenticated using(private.can_access_academy_student(student_id));
create policy voice_submissions_student_add on public.academy_voice_submissions for insert to authenticated with check(student_id=(select auth.uid()));
create policy voice_submissions_staff_update on public.academy_voice_submissions for update to authenticated using(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id)) with check(private.current_academy_role() in ('admin','teacher') and private.can_access_academy_student(student_id));
create policy question_import_staff_all on public.academy_question_import_jobs for all to authenticated using(private.current_academy_role() in ('admin','teacher') and (created_by=(select auth.uid()) or private.current_academy_role()='admin')) with check(private.current_academy_role() in ('admin','teacher') and created_by=(select auth.uid()));
create policy learning_stories_read_published on public.academy_learning_stories for select to authenticated using(published=true or private.current_academy_role()='admin' or student_id=(select auth.uid()));
create policy learning_stories_staff_manage on public.academy_learning_stories for all to authenticated using(private.current_academy_role() in ('admin','teacher')) with check(private.current_academy_role() in ('admin','teacher') and (published=false or consent_confirmed=true));
create policy audit_log_admin_read on public.academy_audit_log for select to authenticated using(private.current_academy_role()='admin');
create policy audit_log_staff_insert on public.academy_audit_log for insert to authenticated with check(actor_id=(select auth.uid()) and private.current_academy_role() in ('admin','teacher'));
create policy error_library_read_active on public.academy_error_library for select to authenticated using(active=true);
create policy error_library_staff_manage on public.academy_error_library for all to authenticated using(private.current_academy_role() in ('admin','teacher')) with check(private.current_academy_role() in ('admin','teacher'));

-- Public certificate verification exposes only the certificate's authenticity fields.
alter table public.academy_certificates add column if not exists verification_token uuid not null default gen_random_uuid();
alter table public.academy_certificates add column if not exists revoked_at timestamptz;
alter table public.academy_certificates add column if not exists expires_at timestamptz;
create unique index if not exists academy_certificates_verification_token_uidx on public.academy_certificates(verification_token);
create or replace function public.verify_academy_certificate(p_code text)
returns table(certificate_code text,title text,student_name text,issued_at timestamptz,valid boolean)
language sql stable security definer set search_path=public,pg_temp as $$
 select c.certificate_code,c.title,p.full_name,c.issued_at,
 (c.revoked_at is null and (c.expires_at is null or c.expires_at>now())) as valid
 from public.academy_certificates c
 join public.academy_profiles p on p.id=c.student_id
 where c.certificate_code=left(btrim(coalesce(p_code,'')),100)
 limit 1;
$$;
revoke all on function public.verify_academy_certificate(text) from public,authenticated;
grant execute on function public.verify_academy_certificate(text) to anon,authenticated;

grant select,insert,update,delete on public.academy_mistake_vault to authenticated;
grant select,insert,update,delete on public.academy_spaced_reviews to authenticated;
grant select,insert,update on public.academy_margin_notes to authenticated;
grant select,insert,update,delete on public.academy_skill_progress to authenticated;
grant select,insert,update,delete on public.academy_feedback_templates to authenticated;
grant select,insert,update on public.academy_weekly_reports to authenticated;
grant select,insert,update,delete on public.academy_calendar_events to authenticated;
grant select,insert,update,delete on public.academy_study_plans to authenticated;
grant select,insert,update on public.academy_voice_submissions to authenticated;
grant select,insert,update,delete on public.academy_question_import_jobs to authenticated;
grant select,insert,update,delete on public.academy_learning_stories to authenticated;
grant select,insert on public.academy_audit_log to authenticated;
grant select,insert,update,delete on public.academy_error_library to authenticated;
