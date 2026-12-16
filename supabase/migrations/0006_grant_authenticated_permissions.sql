-- Migration 0006: Ensure authenticated & anon schema/table grants for Supabase Publishable Keys

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT INSERT ON public.booking_requests TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

CREATE POLICY "Self read admin_profiles"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());
