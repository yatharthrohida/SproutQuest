-- SproutQuest User Profile Fields (Phase 3D-A)
-- Adds only fields actually required by the existing onboarding/profile UI.
-- Safe and non-destructive: existing rows default to onboarding_completed = FALSE.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE;
