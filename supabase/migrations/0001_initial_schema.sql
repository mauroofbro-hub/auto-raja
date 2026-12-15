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
  brand_name_kn TEXT NOT NULL DEFAULT 'ನಮ್ಮ ಆಟೋ ಮುಡಿಪು',
  logo_url TEXT,
  primary_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  default_pickup_name TEXT NOT NULL DEFAULT 'Mudipu',
  default_pickup_name_kn TEXT NOT NULL DEFAULT 'ಮುಡಿಪು',
  business_hours TEXT,
  business_hours_kn TEXT,
  seo_title TEXT NOT NULL DEFAULT 'Namma Auto Mudipu | Local Autorickshaw Service in Mudipu',
  seo_description TEXT NOT NULL DEFAULT 'Check auto fares, explore nearby destinations, and contact your local autorickshaw driver in Mudipu, Mangalore.',
  fare_disclaimer TEXT NOT NULL DEFAULT 'Estimated fares are for reference and may require confirmation. Applicable regulated or metered fares take precedence.',
  fare_disclaimer_kn TEXT NOT NULL DEFAULT 'ಅಂದಾಜು ದರಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ ಮತ್ತು ದೃಢೀಕರಣ ಅಗತ್ಯವಿರಬಹುದು. ನಿಯಂತ್ರಿತ ಅಥವಾ ಮೀಟರ್ ದರಗಳು ಅನ್ವಯವಾಗುತ್ತವೆ.',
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
  starting_location_kn TEXT NOT NULL DEFAULT 'ಮುಡಿಪು',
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
  hero_eyebrow_kn TEXT NOT NULL DEFAULT 'ನಮ್ಮ ಆಟೋ ಮುಡಿಪು',
  hero_heading TEXT NOT NULL DEFAULT 'Your Local Ride, Made Simple.',
  hero_heading_kn TEXT NOT NULL DEFAULT 'ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಪ್ರಯಾಣ, ಈಗ ಇನ್ನಷ್ಟು ಸುಲಭ.',
  hero_subheading TEXT NOT NULL DEFAULT 'Check auto fares, explore nearby destinations and contact your local auto driver in Mudipu.',
  hero_subheading_kn TEXT NOT NULL DEFAULT 'ಮುಡಿಪುವಿನಲ್ಲಿ ಆಟೋ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ನೋಡಿ ಮತ್ತು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.',
  about_heading TEXT NOT NULL DEFAULT 'Trusted Local Auto Service in Mudipu',
  about_heading_kn TEXT NOT NULL DEFAULT 'ಮುಡಿಪುವಿನಲ್ಲಿ ನಂಬಿಕಸ್ಥ ಸ್ಥಳೀಯ ಆಟೋ ಸೇವೆ',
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
