-- Expand the flower catalogue without changing existing flower IDs or inventory.
INSERT INTO flower_catalog (id, name, rarity, price, description) VALUES
  ('bluebell', 'Bluebell', 'common', 75, 'A gentle blue bell-shaped bloom that brightens shaded corners.'),
  ('lavender', 'Lavender', 'uncommon', 125, 'A fragrant purple sprig said to bring calm to the grove.'),
  ('cherry-blossom', 'Cherry Blossom', 'rare', 300, 'A delicate pink bloom that celebrates fresh beginnings.'),
  ('firefly-orchid', 'Firefly Orchid', 'epic', 450, 'An unusual orchid with luminous petals that shimmer at dusk.'),
  ('starlight-lotus', 'Starlight Lotus', 'legendary', 750, 'A radiant lotus said to hold a little piece of the night sky.'),
  ('frost-fern', 'Frost Fern', 'epic', 550, 'A silvery fern whose fronds sparkle like the first winter frost.'),
  ('sunpetal', 'Sunpetal', 'uncommon', 150, 'A cheerful golden flower that turns toward every new morning.'),
  ('aurora-rose', 'Aurora Rose', 'legendary', 900, 'A rare rose with shifting colours inspired by the northern lights.')
ON CONFLICT (id) DO NOTHING;
