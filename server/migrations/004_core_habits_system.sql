-- SproutQuest Core Habits System (Phase 3D-B)
-- Safely extends existing habits and habit_completions tables without dropping data.

ALTER TABLE habits
  ADD COLUMN IF NOT EXISTS growth_points INTEGER NOT NULL DEFAULT 10
    CHECK (growth_points > 0 AND growth_points <= 100),
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_habits_user_active
  ON habits (user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_habits_user_active_lower_name
  ON habits (user_id, LOWER(name))
  WHERE is_active = TRUE;

ALTER TABLE habit_completions
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'completed'
    CHECK (status IN ('completed')),
  ADD COLUMN IF NOT EXISTS growth_points_awarded INTEGER NOT NULL DEFAULT 10
    CHECK (growth_points_awarded >= 0);
