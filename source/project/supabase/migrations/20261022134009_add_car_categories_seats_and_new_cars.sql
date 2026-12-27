/*
# Add car categories, seats, and many new cars + order passenger count

1. Schema changes
- `cars`: add `category` text (economy, sedan, suv, luxury, sport, electric, van) and `seats` int (2-8).
- `orders`: add `passengers` int (1-6) — how many people need a ride.

2. Data changes
- Assign categories + seats to existing 6 cars.
- Insert ~30 new cars across 6 categories (5-7 per category).

3. Security
- No new tables. RLS already enabled on cars and orders.
- No policy changes needed — existing anon/authenticated policies cover new columns.
*/

-- Add category and seats to cars
ALTER TABLE cars ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'sedan';
ALTER TABLE cars ADD COLUMN IF NOT EXISTS seats int NOT NULL DEFAULT 4 CHECK (seats >= 2 AND seats <= 8);

-- Add passengers to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS passengers int NOT NULL DEFAULT 1 CHECK (passengers >= 1 AND passengers <= 6);

-- Assign categories to existing cars
UPDATE cars SET category = 'economy',  seats = 4 WHERE brand = 'Lada'     AND name = 'Granta';
UPDATE cars SET category = 'sedan',    seats = 5 WHERE brand = 'Toyota'   AND name = 'Camry';
UPDATE cars SET category = 'luxury',   seats = 5 WHERE brand = 'BMW'      AND name = '5 Series';
UPDATE cars SET category = 'suv',      seats = 5 WHERE brand = 'Mercedes' AND name = 'GLE';
UPDATE cars SET category = 'sport',    seats = 2 WHERE brand = 'Porsche'  AND name = '911';
UPDATE cars SET category = 'electric', seats = 5 WHERE brand = 'Tesla'    AND name = 'Model S';

-- ===================== ECONOMY (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Kia',       'Picanto',  'economy', 4, 300,   'https://images.pexels.com/photos/20475125/pexels-photo-20475125.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 90,  11, 35, 1,  1, 42, 35, 1),
('Hyundai',   'i10',      'economy', 4, 250,   'https://images.pexels.com/photos/18379673/pexels-photo-18379673.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 90,  11, 35, 1,  1, 40, 32, 1),
('Renault',   'Logan',    'economy', 5, 500,   'https://images.pexels.com/photos/18370675/pexels-photo-18370675.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 95,  10, 38, 2,  2, 45, 38, 1),
('Skoda',     'Fabia',    'economy', 5, 700,   'https://images.pexels.com/photos/7826083/pexels-photo-7826083.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',  95,  10, 40, 2,  2, 48, 40, 1),
('Volkswagen','Polo',     'economy', 5, 900,   'https://images.pexels.com/photos/5021950/pexels-photo-5021950.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',  100, 9,  45, 3,  2, 50, 42, 1)
ON CONFLICT DO NOTHING;

-- ===================== SEDAN (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Hyundai',   'Sonata',   'sedan', 5, 1500,  'https://images.pexels.com/photos/11945283/pexels-photo-11945283.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 120, 9,  55, 6,  2, 55, 50, 2),
('Mazda',     '6',        'sedan', 5, 1800,  'https://images.pexels.com/photos/12920621/pexels-photo-12920621.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 120, 9,  55, 7,  3, 60, 55, 2),
('Lexus',     'ES',       'sedan', 5, 2200,  'https://images.pexels.com/photos/16350113/pexels-photo-16350113.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 130, 8,  70, 9,  3, 62, 65, 2),
('Kia',       'K5',       'sedan', 5, 2000,  'https://images.pexels.com/photos/31138744/pexels-photo-31138744.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 125, 9,  60, 8,  3, 58, 52, 2),
('Honda',     'Accord',   'sedan', 5, 1700,  'https://images.pexels.com/photos/11501948/pexels-photo-11501948.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 120, 9,  55, 6,  2, 57, 52, 2)
ON CONFLICT DO NOTHING;

-- ===================== SUV (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Toyota',    'RAV4',     'suv', 5, 3500,  'https://images.pexels.com/photos/14850138/pexels-photo-14850138.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 140, 11, 90,  12, 4, 55, 75, 3),
('BMW',       'X5',       'suv', 5, 6000,  'https://images.pexels.com/photos/37048035/pexels-photo-37048035.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 12, 120, 18, 5, 65, 85, 4),
('Audi',      'Q7',       'suv', 7, 7000,  'https://images.pexels.com/photos/8766259/pexels-photo-8766259.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 12, 130, 20, 6, 62, 88, 4),
('Volvo',     'XC90',     'suv', 7, 6500,  'https://images.pexels.com/photos/23319054/pexels-photo-23319054.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 11, 120, 18, 5, 60, 85, 4),
('Range Rover','Sport',   'suv', 5, 9000,  'https://images.pexels.com/photos/11396006/pexels-photo-11396006.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 160, 14, 150, 22, 7, 65, 90, 4)
ON CONFLICT DO NOTHING;

-- ===================== LUXURY (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Mercedes',  'S-Class',  'luxury', 5, 12000, 'https://images.pexels.com/photos/15535501/pexels-photo-15535501.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 10, 160, 28, 6, 70, 95, 4),
('BMW',       '7 Series', 'luxury', 5, 11000, 'https://images.pexels.com/photos/37098542/pexels-photo-37098542.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 10, 150, 27, 6, 72, 92, 4),
('Audi',      'A8',       'luxury', 5, 10000, 'https://images.pexels.com/photos/8425413/pexels-photo-8425413.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 145, 10, 140, 25, 5, 70, 90, 4),
('Lexus',     'LS',       'luxury', 5, 9500,  'https://images.pexels.com/photos/8425051/pexels-photo-8425051.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 145, 9,  130, 24, 5, 68, 88, 4),
('Jaguar',    'XJ',       'luxury', 5, 13000, 'https://images.pexels.com/photos/8425453/pexels-photo-8425453.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 11, 160, 30, 7, 75, 92, 5)
ON CONFLICT DO NOTHING;

-- ===================== SPORT (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Chevrolet', 'Corvette', 'sport', 2, 15000, 'https://images.pexels.com/photos/15140372/pexels-photo-15140372.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 90, 16, 180, 30, 7, 98, 80, 5),
('Ferrari',   '488',      'sport', 2, 22000, 'https://images.pexels.com/photos/11931440/pexels-photo-11931440.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 85, 18, 250, 38, 9, 99, 85, 5),
('McLaren',   '720S',     'sport', 2, 28000, 'https://images.pexels.com/photos/29126220/pexels-photo-29126220.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 80, 18, 280, 42, 10, 99, 88, 6),
('Nissan',    'GT-R',     'sport', 2, 16000, 'https://images.pexels.com/photos/38136077/pexels-photo-38136077.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 90, 15, 170, 32, 7, 97, 78, 5),
('Lamborghini','Huracan', 'sport', 2, 30000, 'https://images.pexels.com/photos/37199676/pexels-photo-37199676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 80, 19, 300, 45, 11, 99, 90, 6)
ON CONFLICT DO NOTHING;

-- ===================== ELECTRIC (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Nissan',    'Leaf',     'electric', 5, 3500,  'https://images.pexels.com/photos/20000977/pexels-photo-20000977.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 120, 5, 100, 10, 3, 55, 60, 2),
('Hyundai',   'Ioniq 5',  'electric', 5, 5500,  'https://images.pexels.com/photos/11482362/pexels-photo-11482362.png?auto=compress&cs=tinysrgb&h=650&w=940', 140, 4, 120, 16, 4, 65, 78, 3),
('Tesla',     'Model 3',  'electric', 5, 6000,  'https://images.pexels.com/photos/35736779/pexels-photo-35736779.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 4, 130, 18, 5, 75, 82, 3),
('Tesla',     'Model Y',  'electric', 7, 9000,  'https://images.pexels.com/photos/3846205/pexels-photo-3846205.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 160, 4, 140, 22, 6, 80, 88, 4),
('Polestar',  '2',        'electric', 5, 7000,  'https://images.pexels.com/photos/9800029/pexels-photo-9800029.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 140, 5, 120, 18, 5, 70, 80, 3)
ON CONFLICT DO NOTHING;

-- ===================== VAN (5 new) =====================
INSERT INTO cars (brand, name, category, seats, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
('Volkswagen','Caravelle','van', 8, 5000,  'https://images.pexels.com/photos/39075475/pexels-photo-39075475.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 150, 12, 100, 15, 4, 50, 80, 3),
('Mercedes',  'V-Class',  'van', 8, 8000,  'https://images.pexels.com/photos/21012245/pexels-photo-21012245.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 160, 11, 140, 22, 6, 55, 90, 4),
('Toyota',    'Hiace',    'van', 8, 4500,  'https://images.pexels.com/photos/12960352/pexels-photo-12960352.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 140, 12, 90,  14, 3, 48, 75, 3),
('Ford',      'Transit',  'van', 8, 4000,  'https://images.pexels.com/photos/20993514/pexels-photo-20993514.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 140, 13, 85,  12, 3, 47, 72, 3),
('Citroen',   'SpaceTourer','van', 7, 5500, 'https://images.pexels.com/photos/27155931/pexels-photo-27155931.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 130, 11, 95,  16, 4, 52, 78, 3)
ON CONFLICT DO NOTHING;
