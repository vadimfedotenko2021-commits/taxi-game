/*
# Raise fuel upper bound to 200

The players.fuel column had CHECK (fuel <= 100), but car fuel_capacity
ranges up to 180. Refueling to full tank with a high-capacity car
exceeded the constraint and caused an error. Raise the upper bound to 200.
*/

ALTER TABLE players DROP CONSTRAINT IF EXISTS players_fuel_check;
ALTER TABLE players ADD CONSTRAINT players_fuel_check
  CHECK (fuel >= 0 AND fuel <= 200);
