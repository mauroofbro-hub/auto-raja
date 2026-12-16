-- Migration 0004: Add auto_stand_maps_url and public_website_url to business_settings

ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS auto_stand_maps_url TEXT,
  ADD COLUMN IF NOT EXISTS public_website_url TEXT;
