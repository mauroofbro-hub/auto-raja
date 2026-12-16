-- Namma Auto Mudipu: Initial Relational Schema & Row Level Security
-- Timezone convention: Business-day calculations use Asia/Kolkata (IST)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin Profiles
CREATE TABLE public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'driver_admin' CHECK (role IN ('driver_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function for RLS: checks if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles WHERE id = auth.uid()
  );
$$;

-- 2. Business Settings (single-row config)
CREATE TABLE public.business_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL DEFAULT 'Namma Auto Mudipu',
  brand_name_kn TEXT NOT NULL DEFAULT 'à²¨à²®à³à²® à²†à²Ÿà³‹ à²®à³à²¡à²¿à²ªà³',
  logo_url TEXT,
  primary_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  default_pickup_name TEXT NOT NULL DEFAULT 'Mudipu',
  default_pickup_name_kn TEXT NOT NULL DEFAULT 'à²®à³à²¡à²¿à²ªà³',
  business_hours TEXT,
  business_hours_kn TEXT,
  seo_title TEXT NOT NULL DEFAULT 'Namma Auto Mudipu | Local Autorickshaw Service in Mudipu',
  seo_description TEXT NOT NULL DEFAULT 'Check auto fares, explore nearby destinations, and contact your local autorickshaw driver in Mudipu, Mangalore.',
  fare_disclaimer TEXT NOT NULL DEFAULT 'Estimated fares are for reference and may require confirmation. Applicable regulated or metered fares take precedence.',
  fare_disclaimer_kn TEXT NOT NULL DEFAULT 'à²…à²‚à²¦à²¾à²œà³ à²¦à²°à²—à²³à³ à²®à²¾à²¹à²¿à²¤à²¿à²—à²¾à²—à²¿ à²®à²¾à²¤à³à²° à²®à²¤à³à²¤à³ à²¦à³ƒà²¢à³€à²•à²°à²£ à²…à²—à²¤à³à²¯à²µà²¿à²°à²¬à²¹à³à²¦à³. à²¨à²¿à²¯à²‚à²¤à³à²°à²¿à²¤ à²…à²¥à²µà²¾ à²®à³€à²Ÿà²°à³ à²¦à²°à²—à²³à³ à²…à²¨à³à²µà²¯à²µà²¾à²—à³à²¤à³à²¤à²µà³†.',
  privacy_policy TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Driver Profiles
CREATE TABLE public.driver_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_kn TEXT,
  bio TEXT,
  bio_kn TEXT,
  photo_url TEXT,
  vehicle_model TEXT,
  vehicle_number TEXT,
  vehicle_photo_url TEXT,
  languages TEXT[] NOT NULL DEFAULT ARRAY['Kannada', 'English', 'Tulu'],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Service Areas
CREATE TABLE public.service_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_kn TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Destination Categories
CREATE TABLE public.destination_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_kn TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'map-pin',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Destinations
CREATE TABLE public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_kn TEXT,
  alternate_names TEXT[] NOT NULL DEFAULT '{}',
  starting_location TEXT NOT NULL DEFAULT 'Mudipu',
  starting_location_kn TEXT NOT NULL DEFAULT 'à²®à³à²¡à²¿à²ªà³',
  category_id UUID REFERENCES public.destination_categories(id) ON DELETE SET NULL,
  road_distance_km NUMERIC(6, 2) NOT NULL CHECK (road_distance_km >= 0),
  pricing_method TEXT NOT NULL DEFAULT 'distance' CHECK (pricing_method IN ('fixed', 'distance')),
  fixed_fare NUMERIC(10, 2) CHECK (fixed_fare IS NULL OR fixed_fare >= 0),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  description_kn TEXT,
  image_url TEXT,
  google_maps_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_destinations_active_featured ON public.destinations(is_active, is_archived, is_featured);
CREATE INDEX idx_destinations_category ON public.destinations(category_id);

-- 7. Fare Settings
CREATE TABLE public.fare_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  minimum_fare NUMERIC(10, 2) NOT NULL CHECK (minimum_fare >= 0),
  minimum_fare_distance_km NUMERIC(6, 2) NOT NULL CHECK (minimum_fare_distance_km >= 0),
  per_km_rate NUMERIC(10, 2) NOT NULL CHECK (per_km_rate >= 0),
  waiting_charge_per_min NUMERIC(10, 2) DEFAULT 0 CHECK (waiting_charge_per_min >= 0),
  night_charge_multiplier NUMERIC(4, 2) DEFAULT 1.0 CHECK (night_charge_multiplier >= 1.0),
  night_start_hour INT DEFAULT 22 CHECK (night_start_hour BETWEEN 0 AND 23),
  night_end_hour INT DEFAULT 5 CHECK (night_end_hour BETWEEN 0 AND 23),
  rounding_rule TEXT NOT NULL DEFAULT 'nearest_5' CHECK (rounding_rule IN ('nearest_5', 'nearest_10', 'ceil_5', 'exact')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 8. Fare Change History
CREATE TABLE public.fare_change_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  minimum_fare NUMERIC(10, 2) NOT NULL,
  minimum_fare_distance_km NUMERIC(6, 2) NOT NULL,
  per_km_rate NUMERIC(10, 2) NOT NULL,
  rounding_rule TEXT NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Booking Requests (Public ride enquiry submissions)
CREATE TABLE public.booking_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  pickup_location TEXT NOT NULL,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  destination_name TEXT NOT NULL,
  preferred_datetime TIMESTAMPTZ,
  notes TEXT,
  estimated_fare NUMERIC(10, 2),
  estimated_distance_km NUMERIC(6, 2),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_booking_requests_status_created ON public.booking_requests(status, created_at DESC);

-- 10. Rides (Completed / Recorded offline & online rides with fare snapshots)
CREATE TABLE public.rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE,
  ride_time TIME NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::TIME,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  destination_name_snapshot TEXT NOT NULL,
  starting_location_snapshot TEXT NOT NULL DEFAULT 'Mudipu',
  distance_km_snapshot NUMERIC(6, 2),
  suggested_fare_snapshot NUMERIC(10, 2),
  actual_fare NUMERIC(10, 2) NOT NULL CHECK (actual_fare >= 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'upi')),
  booking_source TEXT NOT NULL CHECK (booking_source IN ('roadside', 'phone', 'whatsapp', 'website', 'regular')),
  booking_request_id UUID REFERENCES public.booking_requests(id) ON DELETE SET NULL,
  notes TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rides_date ON public.rides(ride_date DESC);

-- 11. Daily Adjustments (End-of-day recording preventing double counting)
CREATE TABLE public.daily_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adjustment_date DATE NOT NULL UNIQUE,
  total_reported_rides INT NOT NULL CHECK (total_reported_rides >= 0),
  total_reported_cash NUMERIC(10, 2) NOT NULL CHECK (total_reported_cash >= 0),
  total_reported_upi NUMERIC(10, 2) NOT NULL CHECK (total_reported_upi >= 0),
  recorded_individual_rides_count INT NOT NULL DEFAULT 0,
  recorded_individual_cash NUMERIC(10, 2) NOT NULL DEFAULT 0,
  recorded_individual_upi NUMERIC(10, 2) NOT NULL DEFAULT 0,
  unrecorded_rides_delta INT NOT NULL CHECK (unrecorded_rides_delta >= 0),
  unrecorded_cash_delta NUMERIC(10, 2) NOT NULL CHECK (unrecorded_cash_delta >= 0),
  unrecorded_upi_delta NUMERIC(10, 2) NOT NULL CHECK (unrecorded_upi_delta >= 0),
  notes TEXT,
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Expenses
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE,
  category TEXT NOT NULL CHECK (category IN ('fuel', 'maintenance', 'parking', 'other')),
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_expenses_date ON public.expenses(expense_date DESC);

-- 13. Services
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_kn TEXT NOT NULL,
  description TEXT NOT NULL,
  description_kn TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'car',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Availability Status
CREATE TABLE public.availability_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'on_ride', 'offline')),
  note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id)
);

-- 15. Website Content
CREATE TABLE public.website_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hero_eyebrow TEXT NOT NULL DEFAULT 'NAMMA AUTO MUDIPU',
  hero_eyebrow_kn TEXT NOT NULL DEFAULT 'à²¨à²®à³à²® à²†à²Ÿà³‹ à²®à³à²¡à²¿à²ªà³',
  hero_heading TEXT NOT NULL DEFAULT 'Your Local Ride, Made Simple.',
  hero_heading_kn TEXT NOT NULL DEFAULT 'à²¨à²¿à²®à³à²® à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²ªà³à²°à²¯à²¾à²£, à²ˆà²— à²‡à²¨à³à²¨à²·à³à²Ÿà³ à²¸à³à²²à²­.',
  hero_subheading TEXT NOT NULL DEFAULT 'Check auto fares, explore nearby destinations and contact your local auto driver in Mudipu.',
  hero_subheading_kn TEXT NOT NULL DEFAULT 'à²®à³à²¡à²¿à²ªà³à²µà²¿à²¨à²²à³à²²à²¿ à²†à²Ÿà³‹ à²¦à²°à²—à²³à²¨à³à²¨à³ à²ªà²°à²¿à²¶à³€à²²à²¿à²¸à²¿, à²¹à²¤à³à²¤à²¿à²°à²¦ à²¸à³à²¥à²³à²—à²³à²¨à³à²¨à³ à²¨à³‹à²¡à²¿ à²®à²¤à³à²¤à³ à²¨à²¿à²®à³à²® à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²šà²¾à²²à²•à²°à²¨à³à²¨à³ à²¨à³‡à²°à²µà²¾à²—à²¿ à²¸à²‚à²ªà²°à³à²•à²¿à²¸à²¿.',
  about_heading TEXT NOT NULL DEFAULT 'Trusted Local Auto Service in Mudipu',
  about_heading_kn TEXT NOT NULL DEFAULT 'à²®à³à²¡à²¿à²ªà³à²µà²¿à²¨à²²à³à²²à²¿ à²¨à²‚à²¬à²¿à²•à²¸à³à²¥ à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²¸à³‡à²µà³†',
  about_body TEXT,
  about_body_kn TEXT,
  footer_note TEXT,
  footer_note_kn TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Customer Reviews (Only genuine approved reviews are shown)
CREATE TABLE public.customer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  area TEXT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  comment_kn TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Audit Logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fare_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fare_change_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Safe non-PII, active content only)
CREATE POLICY "Public read business_settings" ON public.business_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read driver_profiles" ON public.driver_profiles FOR SELECT USING (TRUE);
CREATE POLICY "Public read active service_areas" ON public.service_areas FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active destination_categories" ON public.destination_categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active destinations" ON public.destinations FOR SELECT USING (is_active = TRUE AND is_archived = FALSE);
CREATE POLICY "Public read fare_settings" ON public.fare_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read active services" ON public.services FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read availability_status" ON public.availability_status FOR SELECT USING (TRUE);
CREATE POLICY "Public read website_content" ON public.website_content FOR SELECT USING (TRUE);
CREATE POLICY "Public read approved reviews" ON public.customer_reviews FOR SELECT USING (is_approved = TRUE AND is_visible = TRUE);

-- Public Insert Policy for Booking Requests (Pending only)
CREATE POLICY "Public insert pending booking_requests" ON public.booking_requests
  FOR INSERT WITH CHECK (status = 'pending');

-- Admin Full Access Policies
CREATE POLICY "Admin full access admin_profiles" ON public.admin_profiles FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access business_settings" ON public.business_settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access driver_profiles" ON public.driver_profiles FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access service_areas" ON public.service_areas FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access destination_categories" ON public.destination_categories FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access destinations" ON public.destinations FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access fare_settings" ON public.fare_settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access fare_change_history" ON public.fare_change_history FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access booking_requests" ON public.booking_requests FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access rides" ON public.rides FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access daily_adjustments" ON public.daily_adjustments FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access expenses" ON public.expenses FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access services" ON public.services FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access availability_status" ON public.availability_status FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access website_content" ON public.website_content FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access customer_reviews" ON public.customer_reviews FOR ALL USING (public.is_admin());
CREATE POLICY "Admin full access audit_logs" ON public.audit_logs FOR ALL USING (public.is_admin());


-- Migration 0002: Extend fare_settings, destinations, and booking_requests for full Ride Planning

ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS landmark TEXT,
  ADD COLUMN IF NOT EXISTS landmark_kn TEXT;

ALTER TABLE public.fare_settings
  ADD COLUMN IF NOT EXISTS waiting_free_minutes INT NOT NULL DEFAULT 15 CHECK (waiting_free_minutes >= 0),
  ADD COLUMN IF NOT EXISTS round_trip_method TEXT NOT NULL DEFAULT 'double_outward' CHECK (round_trip_method IN ('double_outward', 'custom_multiplier')),
  ADD COLUMN IF NOT EXISTS additional_stop_charge NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (additional_stop_charge >= 0);

ALTER TABLE public.booking_requests
  ADD COLUMN IF NOT EXISTS custom_destination TEXT,
  ADD COLUMN IF NOT EXISTS trip_type TEXT NOT NULL DEFAULT 'one_way' CHECK (trip_type IN ('one_way', 'round_trip')),
  ADD COLUMN IF NOT EXISTS ride_date DATE,
  ADD COLUMN IF NOT EXISTS pickup_time TEXT,
  ADD COLUMN IF NOT EXISTS waiting_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS waiting_duration_minutes INT NOT NULL DEFAULT 0 CHECK (waiting_duration_minutes >= 0),
  ADD COLUMN IF NOT EXISTS return_option TEXT CHECK (return_option IN ('wait_and_return', 'return_later')),
  ADD COLUMN IF NOT EXISTS return_date DATE,
  ADD COLUMN IF NOT EXISTS return_time TEXT;


-- Migration 0003: About Us fields, vehicle_photos table, and public-assets storage policies

ALTER TABLE public.driver_profiles
  ADD COLUMN IF NOT EXISTS experience_text TEXT,
  ADD COLUMN IF NOT EXISTS experience_text_kn TEXT,
  ADD COLUMN IF NOT EXISTS show_experience BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS show_languages BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS show_working_hours BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.website_content
  ADD COLUMN IF NOT EXISTS about_hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS about_story_image_url TEXT,
  ADD COLUMN IF NOT EXISTS about_why_choose JSONB,
  ADD COLUMN IF NOT EXISTS about_vehicle_specs JSONB;

CREATE TABLE IF NOT EXISTS public.vehicle_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  photo_type TEXT NOT NULL DEFAULT 'front_exterior' CHECK (photo_type IN ('front_exterior', 'side_exterior', 'passenger_seating', 'interior', 'other')),
  caption TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.vehicle_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active vehicle_photos"
  ON public.vehicle_photos FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admin full access vehicle_photos"
  ON public.vehicle_photos FOR ALL USING (public.is_admin());

-- Storage bucket for public website images (driver photo, hero, vehicle gallery)
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-assets', 'public-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read public-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'public-assets');

CREATE POLICY "Admin upload public-assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'public-assets' AND public.is_admin());

CREATE POLICY "Admin update public-assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'public-assets' AND public.is_admin());

CREATE POLICY "Admin delete public-assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'public-assets' AND public.is_admin());


-- Migration 0004: Add auto_stand_maps_url and public_website_url to business_settings

ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS auto_stand_maps_url TEXT,
  ADD COLUMN IF NOT EXISTS public_website_url TEXT;


-- Migration 0005: Media Library, Page SEO Settings, and Extended CMS Fields

ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS availability_expiry_hours INT NOT NULL DEFAULT 12 CHECK (availability_expiry_hours BETWEEN 1 AND 72),
  ADD COLUMN IF NOT EXISTS business_email TEXT,
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  ADD COLUMN IF NOT EXISTS default_language TEXT NOT NULL DEFAULT 'en' CHECK (default_language IN ('en', 'kn'));

ALTER TABLE public.website_content
  ADD COLUMN IF NOT EXISTS pages_config JSONB NOT NULL DEFAULT '{}'::JSONB;

ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS public.media_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other' CHECK (category IN ('logos', 'hero', 'driver', 'vehicle', 'destination', 'service', 'graphics', 'other')),
  alt_text TEXT,
  mime_type TEXT,
  size_bytes BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read media_library"
  ON public.media_library FOR SELECT USING (TRUE);

CREATE POLICY "Admin full access media_library"
  ON public.media_library FOR ALL USING (public.is_admin());

CREATE TABLE IF NOT EXISTS public.page_seo_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key TEXT NOT NULL UNIQUE CHECK (page_key IN ('home', 'destinations', 'fare_calculator', 'services', 'about', 'contact')),
  seo_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  og_title TEXT,
  og_description TEXT,
  og_image_url TEXT,
  is_indexable BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.page_seo_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read page_seo_settings"
  ON public.page_seo_settings FOR SELECT USING (TRUE);

CREATE POLICY "Admin full access page_seo_settings"
  ON public.page_seo_settings FOR ALL USING (public.is_admin());


-- Seed data for Namma Auto Mudipu (Initial setup)
-- Note: Admin should verify and update phone numbers, distances, and fare settings in the Admin Dashboard.

INSERT INTO public.business_settings (
  brand_name, brand_name_kn, primary_phone, whatsapp_number,
  default_pickup_name, default_pickup_name_kn, business_hours, business_hours_kn
) VALUES (
  'Namma Auto Mudipu',
  'à²¨à²®à³à²® à²†à²Ÿà³‹ à²®à³à²¡à²¿à²ªà³',
  '+919888685848',
  '919888685848',
  'Mudipu',
  'à²®à³à²¡à²¿à²ªà³',
  '6:00 AM â€“ 10:00 PM (Daily)',
  'à²¬à³†à²³à²¿à²—à³à²—à³† 6:00 â€“ à²°à²¾à²¤à³à²°à²¿ 10:00 (à²ªà³à²°à²¤à²¿à²¦à²¿à²¨)'
);

INSERT INTO public.driver_profiles (
  name, name_kn, bio, bio_kn, vehicle_model, vehicle_number, languages
) VALUES (
  'Local Auto Driver',
  'à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²šà²¾à²²à²•à²°à³',
  'Serving Mudipu, Konaje, Deralakatte and nearby villages with safe, punctual and transparent local autorickshaw rides.',
  'à²®à³à²¡à²¿à²ªà³, à²•à³Šà²£à²¾à²œà³†, à²¦à³‡à²°à²³à²•à²Ÿà³à²Ÿà³† à²®à²¤à³à²¤à³ à²¸à³à²¤à³à²¤à²®à³à²¤à³à²¤à²²à²¿à²¨ à²—à³à²°à²¾à²®à²—à²³à²¿à²—à³† à²¸à³à²°à²•à³à²·à²¿à²¤, à²¸à²®à²¯à²ªà²¾à²²à²¨à³† à²®à²¤à³à²¤à³ à²ªà²¾à²°à²¦à²°à³à²¶à²• à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²¸à³‡à²µà³†.',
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
  'à²¨à²®à³à²® à²†à²Ÿà³‹ à²®à³à²¡à²¿à²ªà³',
  'Your Local Ride, Made Simple.',
  'à²¨à²¿à²®à³à²® à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²ªà³à²°à²¯à²¾à²£, à²ˆà²— à²‡à²¨à³à²¨à²·à³à²Ÿà³ à²¸à³à²²à²­.',
  'Check auto fares, explore nearby destinations and contact your local auto driver in Mudipu.',
  'à²®à³à²¡à²¿à²ªà³à²µà²¿à²¨à²²à³à²²à²¿ à²†à²Ÿà³‹ à²¦à²°à²—à²³à²¨à³à²¨à³ à²ªà²°à²¿à²¶à³€à²²à²¿à²¸à²¿, à²¹à²¤à³à²¤à²¿à²°à²¦ à²¸à³à²¥à²³à²—à²³à²¨à³à²¨à³ à²¨à³‹à²¡à²¿ à²®à²¤à³à²¤à³ à²¨à²¿à²®à³à²® à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²šà²¾à²²à²•à²°à²¨à³à²¨à³ à²¸à²‚à²ªà²°à³à²•à²¿à²¸à²¿.',
  'Direct Local Auto Service in Mudipu',
  'à²®à³à²¡à²¿à²ªà³à²µà²¿à²¨à²²à³à²²à²¿ à²¨à³‡à²° à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²¸à³‡à²µà³†',
  'Namma Auto Mudipu connects passengers directly with a trusted local autorickshaw driver without apps, commissions, or surge pricing.',
  'à²¨à²®à³à²® à²†à²Ÿà³‹ à²®à³à²¡à²¿à²ªà³ à²¯à²¾à²µà³à²¦à³‡ à²†à³à²¯à²ªà³, à²•à²®à²¿à²·à²¨à³ à²…à²¥à²µà²¾ à²¹à³†à²šà³à²šà³à²µà²°à²¿ à²¶à³à²²à³à²•à²µà²¿à²²à³à²²à²¦à³† à²ªà³à²°à²¯à²¾à²£à²¿à²•à²°à²¨à³à²¨à³ à²¨à³‡à²°à²µà²¾à²—à²¿ à²¸à³à²¥à²³à³€à²¯ à²†à²Ÿà³‹ à²šà²¾à²²à²•à²°à³Šà²‚à²¦à²¿à²—à³† à²¸à²‚à²ªà²°à³à²•à²¿à²¸à³à²¤à³à²¤à²¦à³†.'
);

INSERT INTO public.fare_settings (
  minimum_fare, minimum_fare_distance_km, per_km_rate, rounding_rule
) VALUES (
  40.00, 1.50, 20.00, 'nearest_5'
);

INSERT INTO public.destination_categories (slug, name, name_kn, icon_name, sort_order) VALUES
  ('nearby-villages', 'Nearby Villages', 'à²¹à²¤à³à²¤à²¿à²°à²¦ à²—à³à²°à²¾à²®à²—à²³à³', 'map-pin', 1),
  ('hospitals', 'Hospitals', 'à²†à²¸à³à²ªà²¤à³à²°à³†à²—à²³à³', 'heart-pulse', 2),
  ('colleges-universities', 'Colleges & Universities', 'à²•à²¾à²²à³‡à²œà³ à²®à²¤à³à²¤à³ à²µà²¿à²¶à³à²µà²µà²¿à²¦à³à²¯à²¾à²²à²¯à²—à²³à³', 'graduation-cap', 3),
  ('bus-stands', 'Bus Stands', 'à²¬à²¸à³ à²¨à²¿à²²à³à²¦à²¾à²£à²—à²³à³', 'bus', 4),
  ('railway-stations', 'Railway Stations', 'à²°à³ˆà²²à³ à²¨à²¿à²²à³à²¦à²¾à²£à²—à²³à³', 'train-front', 5),
  ('airport', 'Airport', 'à²µà²¿à²®à²¾à²¨ à²¨à²¿à²²à³à²¦à²¾à²£', 'plane', 6),
  ('religious-places', 'Religious Places', 'à²§à²¾à²°à³à²®à²¿à²• à²¸à³à²¥à²³à²—à²³à³', 'landmark', 7),
  ('shopping-areas', 'Shopping Areas', 'à²¶à²¾à²ªà²¿à²‚à²—à³ à²ªà³à²°à²¦à³‡à²¶à²—à²³à³', 'shopping-bag', 8),
  ('tourist-destinations', 'Tourist Destinations', 'à²ªà³à²°à²µà²¾à²¸à²¿ à²¤à²¾à²£à²—à²³à³', 'trees', 9);

INSERT INTO public.services (slug, title, title_kn, description, description_kn, icon_name, sort_order) VALUES
  ('local-rides', 'Local Rides', 'à²¸à³à²¥à²³à³€à²¯ à²ªà³à²°à²¯à²¾à²£', 'Quick point-to-point rides within Mudipu and nearby villages.', 'à²®à³à²¡à²¿à²ªà³ à²®à²¤à³à²¤à³ à²¹à²¤à³à²¤à²¿à²°à²¦ à²—à³à²°à²¾à²®à²—à²³à³Šà²³à²—à³† à²¤à³à²µà²°à²¿à²¤ à²†à²Ÿà³‹ à²¸à³‡à²µà³†.', 'car', 1),
  ('hospital-visits', 'Hospital Visits', 'à²†à²¸à³à²ªà²¤à³à²°à³† à²­à³‡à²Ÿà²¿à²—à²³à³', 'Reliable trips to Yenepoya, K.S. Hegde, AJ and Mangalore hospitals.', 'à²¯à³†à²¨à³†à²ªà³‹à²¯, à²•à³†.à²Žà²¸à³. à²¹à³†à²—à³à²¡à³† à²®à²¤à³à²¤à³ à²®à²‚à²—à²³à³‚à²°à³ à²†à²¸à³à²ªà²¤à³à²°à³†à²—à²³à²¿à²—à³† à²¨à²‚à²¬à²¿à²•à²¸à³à²¥ à²ªà³à²°à²¯à²¾à²£.', 'heart-pulse', 2),
  ('college-trips', 'College Trips', 'à²•à²¾à²²à³‡à²œà³ à²ªà³à²°à²¯à²¾à²£', 'Daily or single trips to Mangalore University, Konaje and nearby campuses.', 'à²®à²‚à²—à²³à³‚à²°à³ à²µà²¿à²¶à³à²µà²µà²¿à²¦à³à²¯à²¾à²²à²¯, à²•à³Šà²£à²¾à²œà³† à²®à²¤à³à²¤à³ à²¹à²¤à³à²¤à²¿à²°à²¦ à²•à²¾à²²à³‡à²œà³à²—à²³à²¿à²—à³† à²ªà³à²°à²¯à²¾à²£.', 'graduation-cap', 3),
  ('advance-rides', 'Advance Rides', 'à²®à³à²‚à²—à²¡ à²¬à³à²•à²¿à²‚à²—à³', 'Schedule early morning or planned trips in advance via call or WhatsApp.', 'à²¬à³†à²³à²—à²¿à²¨ à²…à²¥à²µà²¾ à²¨à²¿à²—à²¦à²¿à²¤ à²ªà³à²°à²¯à²¾à²£à²µà²¨à³à²¨à³ à²•à²°à³† à²…à²¥à²µà²¾ à²µà²¾à²Ÿà³à²¸à²¾à²ªà³ à²®à³‚à²²à²• à²®à³à²‚à²—à²¡à²µà²¾à²—à²¿ à²•à²¾à²¯à³à²¦à²¿à²°à²¿à²¸à²¿.', 'calendar-clock', 4),
  ('station-transfers', 'Railway & Bus Transfers', 'à²°à³ˆà²²à³ à²®à²¤à³à²¤à³ à²¬à²¸à³ à²¨à²¿à²²à³à²¦à²¾à²£ à²¸à³‡à²µà³†', 'Timely drop and pickup for Thokkottu, Mangalore Central and Junction.', 'à²¤à³Šà²•à³à²•à³Šà²Ÿà³à²Ÿà³, à²®à²‚à²—à²³à³‚à²°à³ à²¸à³†à²‚à²Ÿà³à²°à²²à³ à²®à²¤à³à²¤à³ à²œà²‚à²•à³à²·à²¨à³ à²¨à²¿à²²à³à²¦à²¾à²£à²—à²³à²¿à²—à³† à²¸à²®à²¯à²•à³à²•à³† à²¸à²°à²¿à²¯à²¾à²—à²¿ à²¸à³‡à²µà³†.', 'train-front', 5),
  ('long-distance', 'Long-Distance Rides', 'à²¦à³‚à²°à²¦ à²ªà³à²°à²¯à²¾à²£', 'Permitted outstation and extended trips across Dakshina Kannada.', 'à²¦à²•à³à²·à²¿à²£ à²•à²¨à³à²¨à²¡à²¦à²¾à²¦à³à²¯à²‚à²¤ à²…à²¨à³à²®à²¤à²¿à²¸à²²à²¾à²¦ à²¦à³‚à²°à²¦ à²†à²Ÿà³‹ à²ªà³à²°à²¯à²¾à²£.', 'route', 6);

INSERT INTO public.service_areas (name, name_kn, sort_order) VALUES
  ('Mudipu', 'à²®à³à²¡à²¿à²ªà³', 1),
  ('Konaje', 'à²•à³Šà²£à²¾à²œà³†', 2),
  ('Deralakatte', 'à²¦à³‡à²°à²³à²•à²Ÿà³à²Ÿà³†', 3),
  ('Natekal', 'à²¨à²¾à²Ÿà³†à²•à²²à³', 4),
  ('Thokkottu', 'à²¤à³Šà²•à³à²•à³Šà²Ÿà³à²Ÿà³', 5),
  ('Mangalore University', 'à²®à²‚à²—à²³à³‚à²°à³ à²µà²¿à²¶à³à²µà²µà²¿à²¦à³à²¯à²¾à²²à²¯', 6);

