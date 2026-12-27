/*
# Rename cars to real-world brands

Updates the 6 catalog rows in place (same IDs, so existing player_cars
ownership and players.selected_car_id stay valid).

Mapping:
  Econo City Cab        -> Lada Granta
  Drive Silver Sedan    -> Toyota Camry
  Lux Black Executive   -> BMW 5 Series
  Rover White SUV       -> Mercedes GLE
  Velocis Red Sportster -> Porsche 911
  Volt Electric Model X -> Tesla Model S
*/

UPDATE cars SET name = 'Granta',       brand = 'Lada'     WHERE name = 'City Cab';
UPDATE cars SET name = 'Camry',        brand = 'Toyota'   WHERE name = 'Silver Sedan';
UPDATE cars SET name = '5 Series',     brand = 'BMW'      WHERE name = 'Black Executive';
UPDATE cars SET name = 'GLE',          brand = 'Mercedes' WHERE name = 'White SUV';
UPDATE cars SET name = '911',          brand = 'Porsche'  WHERE name = 'Red Sportster';
UPDATE cars SET name = 'Model S',      brand = 'Tesla'    WHERE name = 'Electric Model X';

-- Update historical order_history car_name labels that used the old brand.
UPDATE order_history SET car_name = REPLACE(car_name, 'Econo City Cab', 'Lada Granta')         WHERE car_name LIKE 'Econo%';
UPDATE order_history SET car_name = REPLACE(car_name, 'Drive Silver Sedan', 'Toyota Camry')    WHERE car_name LIKE 'Drive%';
UPDATE order_history SET car_name = REPLACE(car_name, 'Lux Black Executive', 'BMW 5 Series')   WHERE car_name LIKE 'Lux%';
UPDATE order_history SET car_name = REPLACE(car_name, 'Rover White SUV', 'Mercedes GLE')       WHERE car_name LIKE 'Rover%';
UPDATE order_history SET car_name = REPLACE(car_name, 'Velocis Red Sportster', 'Porsche 911')  WHERE car_name LIKE 'Velocis%';
UPDATE order_history SET car_name = REPLACE(car_name, 'Volt Electric Model X', 'Tesla Model S') WHERE car_name LIKE 'Volt%';
