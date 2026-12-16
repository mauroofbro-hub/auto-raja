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
