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
