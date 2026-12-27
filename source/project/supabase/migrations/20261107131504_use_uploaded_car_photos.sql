/*
# Use uploaded car photos

1. Purpose
- Replace the selected vehicle images with the four color photos uploaded to the app's public image collection.
- The browser will load these files from the deployed app instead of the previous external photo URLs.

2. Modified table
- `cars`
- Updates only the existing `photo_url` values for Mazda 6, Ford Transit, Volkswagen Caravelle, and Polestar 2.
- No rows are created or deleted, and no vehicle specifications are changed.

3. Photo mapping
- Mazda 6 -> `/images/cars/image copy 2.png`
- Ford Transit -> `/images/cars/image copy.png`
- Volkswagen Caravelle -> `/images/cars/image.png`
- Polestar 2 -> `/images/cars/image copy 3.png`

4. Security and data safety
- No tables, columns, permissions, or row-level security policies are changed.
- Existing vehicle records remain intact; only their image paths are updated.
*/

UPDATE cars
SET photo_url = '/images/cars/image%20copy%202.png'
WHERE name = '6' AND brand = 'Mazda';

UPDATE cars
SET photo_url = '/images/cars/image%20copy.png'
WHERE name = 'Transit' AND brand = 'Ford';

UPDATE cars
SET photo_url = '/images/cars/image.png'
WHERE name = 'Caravelle' AND brand = 'Volkswagen';

UPDATE cars
SET photo_url = '/images/cars/image%20copy%203.png'
WHERE name = '2' AND brand = 'Polestar';