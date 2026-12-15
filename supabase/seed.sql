-- Seed data for Namma Auto Mudipu (Initial setup)
-- Note: Admin should verify and update phone numbers, distances, and fare settings in the Admin Dashboard.

INSERT INTO public.business_settings (
  brand_name, brand_name_kn, primary_phone, whatsapp_number,
  default_pickup_name, default_pickup_name_kn, business_hours, business_hours_kn
) VALUES (
  'Namma Auto Mudipu',
  'ನಮ್ಮ ಆಟೋ ಮುಡಿಪು',
  '+919888685848',
  '919888685848',
  'Mudipu',
  'ಮುಡಿಪು',
  '6:00 AM – 10:00 PM (Daily)',
  'ಬೆಳಿಗ್ಗೆ 6:00 – ರಾತ್ರಿ 10:00 (ಪ್ರತಿದಿನ)'
);

INSERT INTO public.driver_profiles (
  name, name_kn, bio, bio_kn, vehicle_model, vehicle_number, languages
) VALUES (
  'Local Auto Driver',
  'ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರು',
  'Serving Mudipu, Konaje, Deralakatte and nearby villages with safe, punctual and transparent local autorickshaw rides.',
  'ಮುಡಿಪು, ಕೊಣಾಜೆ, ದೇರಳಕಟ್ಟೆ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಗ್ರಾಮಗಳಿಗೆ ಸುರಕ್ಷಿತ, ಸಮಯಪಾಲನೆ ಮತ್ತು ಪಾರದರ್ಶಕ ಸ್ಥಳೀಯ ಆಟೋ ಸೇವೆ.',
  'TVS King / Bajaj RE Autorickshaw',
  'KA-19-XX-XXXX',
  ARRAY['Kannada', 'English', 'Tulu']
);

INSERT INTO public.availability_status (status, note) VALUES ('available', 'At Mudipu Auto Stand');

INSERT INTO public.website_content (
  hero_eyebrow, hero_eyebrow_kn,
  hero_heading, hero_heading_kn,
  hero_subheading, hero_subheading_kn,
  about_heading, about_heading_kn,
  about_body, about_body_kn
) VALUES (
  'NAMMA AUTO MUDIPU',
  'ನಮ್ಮ ಆಟೋ ಮುಡಿಪು',
  'Your Local Ride, Made Simple.',
  'ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಪ್ರಯಾಣ, ಈಗ ಇನ್ನಷ್ಟು ಸುಲಭ.',
  'Check auto fares, explore nearby destinations and contact your local auto driver in Mudipu.',
  'ಮುಡಿಪುವಿನಲ್ಲಿ ಆಟೋ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ನೋಡಿ ಮತ್ತು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
  'Direct Local Auto Service in Mudipu',
  'ಮುಡಿಪುವಿನಲ್ಲಿ ನೇರ ಸ್ಥಳೀಯ ಆಟೋ ಸೇವೆ',
  'Namma Auto Mudipu connects passengers directly with a trusted local autorickshaw driver without apps, commissions, or surge pricing.',
  'ನಮ್ಮ ಆಟೋ ಮುಡಿಪು ಯಾವುದೇ ಆ್ಯಪ್, ಕಮಿಷನ್ ಅಥವಾ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕವಿಲ್ಲದೆ ಪ್ರಯಾಣಿಕರನ್ನು ನೇರವಾಗಿ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರೊಂದಿಗೆ ಸಂಪರ್ಕಿಸುತ್ತದೆ.'
);

INSERT INTO public.fare_settings (
  minimum_fare, minimum_fare_distance_km, per_km_rate, rounding_rule
) VALUES (
  40.00, 1.50, 20.00, 'nearest_5'
);

INSERT INTO public.destination_categories (slug, name, name_kn, icon_name, sort_order) VALUES
  ('nearby-villages', 'Nearby Villages', 'ಹತ್ತಿರದ ಗ್ರಾಮಗಳು', 'map-pin', 1),
  ('hospitals', 'Hospitals', 'ಆಸ್ಪತ್ರೆಗಳು', 'heart-pulse', 2),
  ('colleges-universities', 'Colleges & Universities', 'ಕಾಲೇಜು ಮತ್ತು ವಿಶ್ವವಿದ್ಯಾಲಯಗಳು', 'graduation-cap', 3),
  ('bus-stands', 'Bus Stands', 'ಬಸ್ ನಿಲ್ದಾಣಗಳು', 'bus', 4),
  ('railway-stations', 'Railway Stations', 'ರೈಲು ನಿಲ್ದಾಣಗಳು', 'train-front', 5),
  ('airport', 'Airport', 'ವಿಮಾನ ನಿಲ್ದಾಣ', 'plane', 6),
  ('religious-places', 'Religious Places', 'ಧಾರ್ಮಿಕ ಸ್ಥಳಗಳು', 'landmark', 7),
  ('shopping-areas', 'Shopping Areas', 'ಶಾಪಿಂಗ್ ಪ್ರದೇಶಗಳು', 'shopping-bag', 8),
  ('tourist-destinations', 'Tourist Destinations', 'ಪ್ರವಾಸಿ ತಾಣಗಳು', 'trees', 9);

INSERT INTO public.services (slug, title, title_kn, description, description_kn, icon_name, sort_order) VALUES
  ('local-rides', 'Local Rides', 'ಸ್ಥಳೀಯ ಪ್ರಯಾಣ', 'Quick point-to-point rides within Mudipu and nearby villages.', 'ಮುಡಿಪು ಮತ್ತು ಹತ್ತಿರದ ಗ್ರಾಮಗಳೊಳಗೆ ತ್ವರಿತ ಆಟೋ ಸೇವೆ.', 'car', 1),
  ('hospital-visits', 'Hospital Visits', 'ಆಸ್ಪತ್ರೆ ಭೇಟಿಗಳು', 'Reliable trips to Yenepoya, K.S. Hegde, AJ and Mangalore hospitals.', 'ಯೆನೆಪೋಯ, ಕೆ.ಎಸ್. ಹೆಗ್ಡೆ ಮತ್ತು ಮಂಗಳೂರು ಆಸ್ಪತ್ರೆಗಳಿಗೆ ನಂಬಿಕಸ್ಥ ಪ್ರಯಾಣ.', 'heart-pulse', 2),
  ('college-trips', 'College Trips', 'ಕಾಲೇಜು ಪ್ರಯಾಣ', 'Daily or single trips to Mangalore University, Konaje and nearby campuses.', 'ಮಂಗಳೂರು ವಿಶ್ವವಿದ್ಯಾಲಯ, ಕೊಣಾಜೆ ಮತ್ತು ಹತ್ತಿರದ ಕಾಲೇಜುಗಳಿಗೆ ಪ್ರಯಾಣ.', 'graduation-cap', 3),
  ('advance-rides', 'Advance Rides', 'ಮುಂಗಡ ಬುಕಿಂಗ್', 'Schedule early morning or planned trips in advance via call or WhatsApp.', 'ಬೆಳಗಿನ ಅಥವಾ ನಿಗದಿತ ಪ್ರಯಾಣವನ್ನು ಕರೆ ಅಥವಾ ವಾಟ್ಸಾಪ್ ಮೂಲಕ ಮುಂಗಡವಾಗಿ ಕಾಯ್ದಿರಿಸಿ.', 'calendar-clock', 4),
  ('station-transfers', 'Railway & Bus Transfers', 'ರೈಲು ಮತ್ತು ಬಸ್ ನಿಲ್ದಾಣ ಸೇವೆ', 'Timely drop and pickup for Thokkottu, Mangalore Central and Junction.', 'ತೊಕ್ಕೊಟ್ಟು, ಮಂಗಳೂರು ಸೆಂಟ್ರಲ್ ಮತ್ತು ಜಂಕ್ಷನ್ ನಿಲ್ದಾಣಗಳಿಗೆ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಸೇವೆ.', 'train-front', 5),
  ('long-distance', 'Long-Distance Rides', 'ದೂರದ ಪ್ರಯಾಣ', 'Permitted outstation and extended trips across Dakshina Kannada.', 'ದಕ್ಷಿಣ ಕನ್ನಡದಾದ್ಯಂತ ಅನುಮತಿಸಲಾದ ದೂರದ ಆಟೋ ಪ್ರಯಾಣ.', 'route', 6);

INSERT INTO public.service_areas (name, name_kn, sort_order) VALUES
  ('Mudipu', 'ಮುಡಿಪು', 1),
  ('Konaje', 'ಕೊಣಾಜೆ', 2),
  ('Deralakatte', 'ದೇರಳಕಟ್ಟೆ', 3),
  ('Natekal', 'ನಾಟೆಕಲ್', 4),
  ('Thokkottu', 'ತೊಕ್ಕೊಟ್ಟು', 5),
  ('Mangalore University', 'ಮಂಗಳೂರು ವಿಶ್ವವಿದ್ಯಾಲಯ', 6);
