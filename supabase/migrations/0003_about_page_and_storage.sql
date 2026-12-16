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
