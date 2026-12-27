/*
# Update car photos to match brand and model

Updates photo_url for all cars so each photo actually shows the car
matching its brand + name. Previously many photos were generic or wrong.
No schema changes, no security changes — only data updates on the cars table.
*/

-- ===================== ECONOMY =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/20379445/pexels-photo-20379445.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Lada' AND name = 'Granta';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/20475125/pexels-photo-20475125.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Kia' AND name = 'Picanto';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/8984923/pexels-photo-8984923.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Hyundai' AND name = 'i10';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/30135418/pexels-photo-30135418.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Renault' AND name = 'Logan';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/19847368/pexels-photo-19847368.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Skoda' AND name = 'Fabia';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16625624/pexels-photo-16625624.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Volkswagen' AND name = 'Polo';

-- ===================== SEDAN =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/11285174/pexels-photo-11285174.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Toyota' AND name = 'Camry';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16420383/pexels-photo-16420383.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Hyundai' AND name = 'Sonata';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16028417/pexels-photo-16028417.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Mazda' AND name = '6';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16350113/pexels-photo-16350113.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Lexus' AND name = 'ES';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/27639321/pexels-photo-27639321.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Kia' AND name = 'K5';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/6128305/pexels-photo-6128305.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Honda' AND name = 'Accord';

-- ===================== SUV =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/14692379/pexels-photo-14692379.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Mercedes' AND name = 'GLE';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/7762683/pexels-photo-7762683.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'BMW' AND name = 'X5';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/14487752/pexels-photo-14487752.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Audi' AND name = 'Q7';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/4259350/pexels-photo-4259350.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Volvo' AND name = 'XC90';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/28496683/pexels-photo-28496683.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Range Rover' AND name = 'Sport';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16978862/pexels-photo-16978862.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Toyota' AND name = 'RAV4';

-- ===================== LUXURY =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/18369294/pexels-photo-18369294.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Mercedes' AND name = 'S-Class';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/18029642/pexels-photo-18029642.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'BMW' AND name = '7 Series';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/6920645/pexels-photo-6920645.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Audi' AND name = 'A8';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17791123/pexels-photo-17791123.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Lexus' AND name = 'LS';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/12900258/pexels-photo-12900258.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Jaguar' AND name = 'XJ';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16439513/pexels-photo-16439513.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'BMW' AND name = '5 Series';

-- ===================== SPORT =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/35849576/pexels-photo-35849576.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Porsche' AND name = '911';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/8561774/pexels-photo-8561774.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Chevrolet' AND name = 'Corvette';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/4651250/pexels-photo-4651250.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Ferrari' AND name = '488';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17883964/pexels-photo-17883964.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'McLaren' AND name = '720S';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/37921403/pexels-photo-37921403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Nissan' AND name = 'GT-R';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17855878/pexels-photo-17855878.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Lamborghini' AND name = 'Huracan';

-- ===================== ELECTRIC =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/28576665/pexels-photo-28576665.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Tesla' AND name = 'Model S';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/10029873/pexels-photo-10029873.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Tesla' AND name = 'Model 3';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/12554296/pexels-photo-12554296.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Tesla' AND name = 'Model Y';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/16163163/pexels-photo-16163163.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Nissan' AND name = 'Leaf';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17920198/pexels-photo-17920198.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Hyundai' AND name = 'Ioniq 5';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/35733269/pexels-photo-35733269.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Polestar' AND name = '2';

-- ===================== VAN =====================
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17455633/pexels-photo-17455633.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Mercedes' AND name = 'V-Class';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/19548262/pexels-photo-19548262.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Toyota' AND name = 'Hiace';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17451051/pexels-photo-17451051.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Ford' AND name = 'Transit';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/39075475/pexels-photo-39075475.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Volkswagen' AND name = 'Caravelle';
UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17130380/pexels-photo-17130380.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' WHERE brand = 'Citroen' AND name = 'SpaceTourer';
