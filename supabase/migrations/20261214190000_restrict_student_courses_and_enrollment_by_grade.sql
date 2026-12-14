-- Students may only discover courses assigned to their own academic year.
-- Public visitors retain access to the published public catalogue; staff retain their existing scoped access.
create policy courses_student_grade_scope
on public.courses
as restrictive
for select
to authenticated
using (
  private.current_academy_role() <> 'student'
  or exists (
    select 1
    from public.academy_profiles p
    where p.id = (select auth.uid())
      and (
        (p.grade_level = 'الصف الأول الإعدادي' and (courses.school_year = 'first_prep' or courses.grade_level = 'الأول الإعدادي'))
        or (p.grade_level = 'الصف الثاني الإعدادي' and (courses.school_year = 'second_prep' or courses.grade_level = 'الثاني الإعدادي'))
        or (p.grade_level = 'الصف الثالث الإعدادي' and (courses.school_year = 'third_prep' or courses.grade_level = 'الثالث الإعدادي'))
        or (p.grade_level = 'الصف الأول الثانوي العام' and (courses.school_year = 'first_secondary' or courses.grade_level = 'الأول الثانوي'))
        or (p.grade_level = 'الصف الثاني الثانوي العام' and (courses.school_year = 'second_secondary' or courses.grade_level = 'الثاني الثانوي'))
        or (p.grade_level = 'الصف الثالث الثانوي العام' and (courses.school_year = 'third_secondary' or courses.grade_level = 'الثالث الثانوي'))
        or (p.grade_level = 'الأول الثانوي بكالوريا' and (courses.school_year = 'first_baccalaureate' or courses.grade_level = 'البكالوريا - السنة الأولى'))
        or (p.grade_level = 'الثاني الثانوي بكالوريا' and (courses.school_year = 'second_baccalaureate' or courses.grade_level = 'البكالوريا - السنة الثانية'))
      )
  )
);

-- Prevent a student from self-enrolling in a published course for another grade,
-- even if they call the Data API directly instead of using the interface.
create policy enrollments_student_grade_scope
on public.enrollments
as restrictive
for insert
to authenticated
with check (
  private.current_academy_role() <> 'student'
  or exists (
    select 1
    from public.academy_profiles p
    join public.courses c on c.id = enrollments.course_id
    where p.id = (select auth.uid())
      and (
        (p.grade_level = 'الصف الأول الإعدادي' and (c.school_year = 'first_prep' or c.grade_level = 'الأول الإعدادي'))
        or (p.grade_level = 'الصف الثاني الإعدادي' and (c.school_year = 'second_prep' or c.grade_level = 'الثاني الإعدادي'))
        or (p.grade_level = 'الصف الثالث الإعدادي' and (c.school_year = 'third_prep' or c.grade_level = 'الثالث الإعدادي'))
        or (p.grade_level = 'الصف الأول الثانوي العام' and (c.school_year = 'first_secondary' or c.grade_level = 'الأول الثانوي'))
        or (p.grade_level = 'الصف الثاني الثانوي العام' and (c.school_year = 'second_secondary' or c.grade_level = 'الثاني الثانوي'))
        or (p.grade_level = 'الصف الثالث الثانوي العام' and (c.school_year = 'third_secondary' or c.grade_level = 'الثالث الثانوي'))
        or (p.grade_level = 'الأول الثانوي بكالوريا' and (c.school_year = 'first_baccalaureate' or c.grade_level = 'البكالوريا - السنة الأولى'))
        or (p.grade_level = 'الثاني الثانوي بكالوريا' and (c.school_year = 'second_baccalaureate' or c.grade_level = 'البكالوريا - السنة الثانية'))
      )
  )
);
