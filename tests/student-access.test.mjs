import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../supabase/migrations/20261214190000_restrict_student_courses_and_enrollment_by_grade.sql', import.meta.url), 'utf8');
const assignmentPolicies = readFileSync(new URL('../supabase/migrations/20261208215831_tighten_student_grade_and_assignment_access.sql', import.meta.url), 'utf8');

test('student course loading maps the selected grade to the course school year', () => {
  assert.match(app, /schoolYearForStudentGrade/);
  assert.match(app, /courseQuery\.eq\('school_year',year\)/);
  assert.doesNotMatch(app, /grade_level\.is\.null/);
});

test('student assignments are loaded through enrollment-scoped RLS', () => {
  assert.match(app, /from\('assignments'\)\.select\('\*'\)\.eq\('published',true\)/);
  assert.match(assignmentPolicies, /assignments_read_enrolled_or_staff/);
});

test('database restricts student course reads and self-enrollment to the matching grade', () => {
  assert.match(migration, /courses_student_grade_scope[\s\S]*?as restrictive[\s\S]*?for select/);
  assert.match(migration, /enrollments_student_grade_scope[\s\S]*?as restrictive[\s\S]*?for insert/);
  for (const year of ['first_prep','second_prep','third_prep','first_secondary','second_secondary','third_secondary','first_baccalaureate','second_baccalaureate']) {
    assert.ok(migration.includes(year), 'missing grade mapping: ' + year);
  }
});
