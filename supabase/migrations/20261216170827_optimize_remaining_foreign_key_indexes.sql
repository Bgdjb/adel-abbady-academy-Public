-- Added to the hosted project on 2026-12-16.
-- Cover foreign-key columns used by account controls, moderation, progress, and parent invites.
CREATE INDEX IF NOT EXISTS academy_account_controls_updated_by_idx ON public.academy_account_controls (updated_by);
CREATE INDEX IF NOT EXISTS academy_discussion_reports_reporter_id_idx ON public.academy_discussion_reports (reporter_id);
CREATE INDEX IF NOT EXISTS academy_discussion_reports_reviewed_by_idx ON public.academy_discussion_reports (reviewed_by);
CREATE INDEX IF NOT EXISTS academy_lesson_progress_lesson_id_idx ON public.academy_lesson_progress (lesson_id);
CREATE INDEX IF NOT EXISTS academy_moderation_appeals_restriction_id_idx ON public.academy_moderation_appeals (restriction_id);
CREATE INDEX IF NOT EXISTS academy_moderation_appeals_reviewed_by_idx ON public.academy_moderation_appeals (reviewed_by);
CREATE INDEX IF NOT EXISTS academy_moderation_restrictions_created_by_idx ON public.academy_moderation_restrictions (created_by);
CREATE INDEX IF NOT EXISTS academy_moderation_restrictions_lifted_by_idx ON public.academy_moderation_restrictions (lifted_by);
CREATE INDEX IF NOT EXISTS parent_link_invites_created_by_idx ON public.parent_link_invites (created_by);
CREATE INDEX IF NOT EXISTS parent_link_invites_redeemed_by_idx ON public.parent_link_invites (redeemed_by);
