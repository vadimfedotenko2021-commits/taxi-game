/*
# Taxi Game Schema (Telegram Mini App)

1. Purpose
   A Telegram Mini App taxi driving game. Players earn money and XP by accepting
   fares, buy and switch between cars, manage fuel and condition (repairs), and
   climb a global rating. Players are identified by their Telegram user id (bigint).
   No Supabase auth is used — the anon-key client talks to the DB directly, so
   every policy grants TO anon, authenticated.

2. New Tables
   - `players`: money, level, xp, fuel, condition, selected car, stats.
   - `cars`: catalog of purchasable cars.
   - `player_cars`: ownership rows.
   - `orders`: pending fare offers a player can accept.
   - `order_history`: log of completed trips for stats and rating.

3. Security
   - RLS enabled on every table.
   - All policies TO anon, authenticated (no Supabase sign-in).
*/

-- ---------- players ----------
CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id bigint UNIQUE NOT NULL,
  telegram_username text,
  name text NOT NULL DEFAULT 'Driver',
  money numeric NOT NULL DEFAULT 500 CHECK (money >= 0),
  level int NOT NULL DEFAULT 1 CHECK (level >= 1),
  xp int NOT NULL DEFAULT 0 CHECK (xp >= 0),
  fuel numeric NOT NULL DEFAULT 100 CHECK (fuel >= 0 AND fuel <= 100),
  condition numeric NOT NULL DEFAULT 100 CHECK (condition >= 0 AND condition <= 100),
  selected_car_id uuid,
  completed_orders int NOT NULL DEFAULT 0,
  total_earnings numeric NOT NULL DEFAULT 0,
  rating numeric NOT NULL DEFAULT 5.0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "players_select" ON players;
CREATE POLICY "players_select" ON players FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "players_insert" ON players;
CREATE POLICY "players_insert" ON players FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "players_update" ON players;
CREATE POLICY "players_update" ON players FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "players_delete" ON players;
CREATE POLICY "players_delete" ON players FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- cars ----------
CREATE TABLE IF NOT EXISTS cars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text NOT NULL,
  price numeric NOT NULL DEFAULT 0 CHECK (price >= 0),
  photo_url text NOT NULL,
  fuel_capacity numeric NOT NULL DEFAULT 100,
  fuel_consumption numeric NOT NULL DEFAULT 10 CHECK (fuel_consumption > 0),
  repair_cost numeric NOT NULL DEFAULT 50 CHECK (repair_cost >= 0),
  fare_bonus numeric NOT NULL DEFAULT 0 CHECK (fare_bonus >= 0),
  required_level int NOT NULL DEFAULT 1 CHECK (required_level >= 1),
  speed int NOT NULL DEFAULT 50,
  comfort int NOT NULL DEFAULT 50,
  tier int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE cars ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cars_select" ON cars;
CREATE POLICY "cars_select" ON cars FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "cars_insert" ON cars;
CREATE POLICY "cars_insert" ON cars FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "cars_update" ON cars;
CREATE POLICY "cars_update" ON cars FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "cars_delete" ON cars;
CREATE POLICY "cars_delete" ON cars FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- player_cars ----------
CREATE TABLE IF NOT EXISTS player_cars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  car_id uuid NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, car_id)
);

ALTER TABLE player_cars ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "player_cars_select" ON player_cars;
CREATE POLICY "player_cars_select" ON player_cars FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "player_cars_insert" ON player_cars;
CREATE POLICY "player_cars_insert" ON player_cars FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "player_cars_update" ON player_cars;
CREATE POLICY "player_cars_update" ON player_cars FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "player_cars_delete" ON player_cars;
CREATE POLICY "player_cars_delete" ON player_cars FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- orders ----------
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  passenger_name text NOT NULL,
  distance_km numeric NOT NULL CHECK (distance_km > 0),
  fare numeric NOT NULL CHECK (fare > 0),
  tip numeric NOT NULL DEFAULT 0 CHECK (tip >= 0),
  rating_reward numeric NOT NULL DEFAULT 0.1,
  xp_reward int NOT NULL DEFAULT 10 CHECK (xp_reward > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "orders_update" ON orders;
CREATE POLICY "orders_update" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "orders_delete" ON orders;
CREATE POLICY "orders_delete" ON orders FOR DELETE
  TO anon, authenticated USING (true);

-- ---------- order_history ----------
CREATE TABLE IF NOT EXISTS order_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  passenger_name text NOT NULL,
  distance_km numeric NOT NULL,
  fare numeric NOT NULL,
  tip numeric NOT NULL DEFAULT 0,
  xp_earned int NOT NULL DEFAULT 0,
  car_name text,
  completed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE order_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "order_history_select" ON order_history;
CREATE POLICY "order_history_select" ON order_history FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "order_history_insert" ON order_history;
CREATE POLICY "order_history_insert" ON order_history FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "order_history_update" ON order_history;
CREATE POLICY "order_history_update" ON order_history FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "order_history_delete" ON order_history;
CREATE POLICY "order_history_delete" ON order_history FOR DELETE
  TO anon, authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_players_telegram ON players(telegram_user_id);
CREATE INDEX IF NOT EXISTS idx_player_cars_player ON player_cars(player_id);
CREATE INDEX IF NOT EXISTS idx_orders_player ON orders(player_id);
CREATE INDEX IF NOT EXISTS idx_order_history_player ON order_history(player_id);
CREATE INDEX IF NOT EXISTS idx_order_history_completed ON order_history(completed_at DESC);
