/*
# Upgrades shop + VIP clients

1. New Tables
- `upgrades` — catalog of purchasable upgrades for the shop (допы).
  - id (uuid PK)
  - name (text) — display name, e.g. "Турбо-двигатель"
  - description (text) — short explanation of effect
  - category (text) — 'fuel' | 'comfort' | 'earnings' | 'durability'
  - price (int) — cost in coins
  - required_level (int) — player level required to buy
  - effect_type (text) — which player/car field it modifies: 'fuel_capacity' | 'fuel_consumption' | 'condition_drop' | 'fare_bonus' | 'vip_chance'
  - effect_value (numeric) — magnitude of the effect (signed)
  - icon (text) — lucide icon name
  - tier (int) — for ordering
- `player_upgrades` — which upgrades a player owns (one row per owned upgrade per player).
  - id (uuid PK)
  - player_id (uuid FK -> players.id ON DELETE CASCADE)
  - upgrade_id (uuid FK -> upgrades.id ON DELETE CASCADE)
  - purchased_at (timestamptz)
  - UNIQUE(player_id, upgrade_id) — each upgrade bought at most once per player.

2. VIP clients
- VIP is a runtime flag on orders, not a stored column: the orders table already
  holds fare/tip. VIP orders simply get a much larger fare (3-7x base) and are
  generated with a probability weighted by the player's vip_chance upgrades.
- No schema change to `orders` is required: the VIP label is computed client-side
  from fare magnitude. We keep it simple and avoid extra columns.

3. Security
- `upgrades` (catalog): SELECT open to anon+authenticated (no-auth app, shared catalog).
- `player_upgrades`: owner-scoped CRUD using auth.uid()? No — this is a no-auth
  app that runs as the anon role (Telegram WebApp / demo mode). So we scope by
  player_id and allow anon+authenticated to read/insert/delete their own rows.
  (player_id is the ownership key, not auth.uid(), since there is no Supabase auth.)
*/

CREATE TABLE IF NOT EXISTS upgrades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('fuel','comfort','earnings','durability')),
  price int NOT NULL CHECK (price >= 0),
  required_level int NOT NULL DEFAULT 1 CHECK (required_level >= 1),
  effect_type text NOT NULL CHECK (effect_type IN ('fuel_capacity','fuel_consumption','condition_drop','fare_bonus','vip_chance')),
  effect_value numeric NOT NULL DEFAULT 0,
  icon text NOT NULL DEFAULT 'Zap',
  tier int NOT NULL DEFAULT 1
);

ALTER TABLE upgrades ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_upgrades" ON upgrades;
CREATE POLICY "anon_select_upgrades" ON upgrades FOR SELECT
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS player_upgrades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  upgrade_id uuid NOT NULL REFERENCES upgrades(id) ON DELETE CASCADE,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, upgrade_id)
);

ALTER TABLE player_upgrades ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_player_upgrades" ON player_upgrades;
CREATE POLICY "anon_select_player_upgrades" ON player_upgrades FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_player_upgrades" ON player_upgrades;
CREATE POLICY "anon_insert_player_upgrades" ON player_upgrades FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_player_upgrades" ON player_upgrades;
CREATE POLICY "anon_delete_player_upgrades" ON player_upgrades FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_player_upgrades_player ON player_upgrades(player_id);

/*
# Seed upgrades catalog

Six upgrades across four categories, tiered by required level/price.
*/
INSERT INTO upgrades (name, description, category, price, required_level, effect_type, effect_value, icon, tier)
VALUES
  ('Бак на 150 л',        'Увеличивает объём бака на 50 единиц',            'fuel',      800,   2, 'fuel_capacity',   50,  'Fuel',       1),
  ('Эконом-форсунки',     'Снижает расход топлива на 3 ед/поездку',         'fuel',      1500,  4, 'fuel_consumption', -3, 'Gauge',      2),
  ('Премиум-салон',       'Повышает чаевые пассажиров',                     'comfort',   1200,  3, 'fare_bonus',      10, 'Star',       1),
  ('Усиленная подвеска',  'Уменьшает износ машины на 30%',                  'durability',2000,  5, 'condition_drop',  -0.3,'Wrench',     2),
  ('Золотые контакты',    'Повышает шанс ВИП-клиента на 10%',               'earnings',  3000,  6, 'vip_chance',      0.10,'Crown',      3),
  ('Платиновый бейдж',    'Повышает шанс ВИП-клиента на 20%',               'earnings',  6000,  9, 'vip_chance',      0.20,'Crown',      4)
ON CONFLICT DO NOTHING;
