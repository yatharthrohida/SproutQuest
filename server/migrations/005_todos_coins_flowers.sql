-- Daily todos, a persistent coin wallet and a flower catalog.
ALTER TABLE users ADD COLUMN IF NOT EXISTS coin_balance INTEGER NOT NULL DEFAULT 0 CHECK (coin_balance >= 0);

CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL CHECK (char_length(trim(title)) > 0),
  task_date DATE NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX todos_user_date_idx ON todos(user_id, task_date);

-- A reward is recorded once per source, even if a completion is undone.
CREATE TABLE coin_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('habit', 'todo', 'purchase')),
  source_key TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount <> 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, source_type, source_key)
);
CREATE INDEX coin_transactions_user_idx ON coin_transactions(user_id, created_at DESC);

CREATE TABLE flower_catalog (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  rarity VARCHAR(20) NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  description TEXT NOT NULL
);
INSERT INTO flower_catalog (id, name, rarity, price, description) VALUES
 ('pink-peony', 'Pink Peony', 'common', 50, 'A full, soft pink bloom.'),
 ('violet-iris', 'Violet Iris', 'uncommon', 100, 'An elegant purple flower with sculpted petals.'),
 ('golden-lily', 'Golden Lily', 'rare', 250, 'A luminous golden lily.'),
 ('moonflower', 'Moonflower', 'legendary', 500, 'A cool blue bloom with a magical glow.');

CREATE TABLE flower_inventory (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flower_id TEXT NOT NULL REFERENCES flower_catalog(id),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  PRIMARY KEY (user_id, flower_id)
);
