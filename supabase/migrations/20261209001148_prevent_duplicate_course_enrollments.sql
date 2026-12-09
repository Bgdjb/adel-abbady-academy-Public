-- The existing core migration already enforces UNIQUE(course_id, student_id).
-- Remove the redundant secondary index if it exists; preserve the constraint-backed index.
DROP INDEX IF EXISTS public.enrollments_course_student_unique;
