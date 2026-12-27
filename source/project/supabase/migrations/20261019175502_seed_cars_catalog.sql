/*
# Seed car catalog

Populates the `cars` table with 6 starter cars spanning tiers 1-5.
Each has a real photo, price, fuel/repair stats, and level requirements.
Idempotent: uses ON CONFLICT DO NOTHING keyed by name+brand.
*/

INSERT INTO cars (name, brand, price, photo_url, fuel_capacity, fuel_consumption, repair_cost, fare_bonus, required_level, speed, comfort, tier)
VALUES
  ('City Cab', 'Econo', 0,
   'https://images.pexels.com/photos/5108913/pexels-photo-5108913.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   100, 12, 40, 0, 1, 40, 30, 1),
  ('Silver Sedan', 'Drive', 1200,
   'https://images.pexels.com/photos/11945283/pexels-photo-11945283.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   120, 10, 60, 5, 2, 55, 50, 2),
  ('Black Executive', 'Lux', 4500,
   'https://images.pexels.com/photos/37094847/pexels-photo-37094847.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   140, 9, 100, 15, 4, 70, 80, 3),
  ('White SUV', 'Rover', 8000,
   'https://images.pexels.com/photos/27497571/pexels-photo-27497571.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   160, 13, 140, 20, 6, 60, 90, 4),
  ('Red Sportster', 'Velocis', 18000,
   'https://images.pexels.com/photos/33074675/pexels-photo-33074675.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   100, 16, 220, 35, 8, 95, 85, 5),
  ('Electric Model X', 'Volt', 25000,
   'https://images.pexels.com/photos/10029873/pexels-photo-10029873.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
   180, 6, 180, 40, 10, 90, 95, 6)
ON CONFLICT DO NOTHING;
