/*
# Update car photos to match real brand/model

Updates photo_url for each car to a photo of the actual brand/model.
*/

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/17790801/pexels-photo-17790801.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'Lada' AND name = 'Granta';

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/11285174/pexels-photo-11285174.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'Toyota' AND name = 'Camry';

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/11501007/pexels-photo-11501007.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'BMW' AND name = '5 Series';

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/14692379/pexels-photo-14692379.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'Mercedes' AND name = 'GLE';

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/35849576/pexels-photo-35849576.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'Porsche' AND name = '911';

UPDATE cars SET photo_url = 'https://images.pexels.com/photos/28576665/pexels-photo-28576665.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
  WHERE brand = 'Tesla' AND name = 'Model S';
