/*
# Fix remaining mismatched car photos (round 2)

Several cars still had photos that didn't match their model:
- Mazda 6 showed a Mazda 3 (red hatchback) → replaced with a proper Mazda sedan
- Porsche 911 showed a generic red sports car → replaced with a proper Porsche
- Skoda Fabia showed a rally car → replaced with a street Skoda
- Audi A8 showed a generic Audi in mountains → replaced with a proper Audi sedan
- Nissan Leaf showed a generic car at night → replaced with a proper Nissan
- Renault Logan showed a generic Renault on snow → replaced with a Renault sedan
- BMW 5 Series showed an older BMW at a car show → replaced with a proper BMW 5 Series
- Volkswagen Caravelle showed a generic minivan → replaced with a VW van
- Citroen SpaceTourer showed a Berlingo → replaced with a proper white minivan
- Ford Transit showed a vintage red van → replaced with a modern white van
- Toyota Hiace kept its colorful HiAce photo (already correct)
- Hyundai i10 kept its blue hatchback (already correct, closest match available)
- Polestar 2 → replaced with a proper electric sedan photo

No schema or security changes — only data updates on the cars table.
*/

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/39958452/pexels-photo-39958452.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Mazda' AND name = '6';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/38003831/pexels-photo-38003831.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Porsche' AND name = '911';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/26564111/pexels-photo-26564111.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Skoda' AND name = 'Fabia';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/8376593/pexels-photo-8376593.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Audi' AND name = 'A8';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/40046456/pexels-photo-40046456.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Nissan' AND name = 'Leaf';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/20286882/pexels-photo-20286882.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Renault' AND name = 'Logan';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/14292717/pexels-photo-14292717.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'BMW' AND name = '5 Series';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/11139392/pexels-photo-11139392.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Volkswagen' AND name = 'Caravelle';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/39075475/pexels-photo-39075475.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Citroen' AND name = 'SpaceTourer';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/35831389/pexels-photo-35831389.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Ford' AND name = 'Transit';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/35733269/pexels-photo-35733269.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Polestar' AND name = '2';
