-- Persist user-placed flowers in the garden. Inventory tracks flowers not currently planted.
CREATE TABLE garden_plants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flower_id TEXT NOT NULL REFERENCES flower_catalog(id),
  position_x NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (position_x BETWEEN 5 AND 95),
  position_y NUMERIC(5,2) NOT NULL DEFAULT 50 CHECK (position_y BETWEEN 10 AND 90),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX garden_plants_user_idx ON garden_plants(user_id, created_at);
