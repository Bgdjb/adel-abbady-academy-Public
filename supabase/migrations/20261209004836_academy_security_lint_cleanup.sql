
drop view if exists public.academy_student_points;
revoke all on function public.award_points_for_graded_challenge() from public,anon,authenticated;

