import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { SettingsAdminClient } from "@/components/admin/settings-admin-client";

export default async function AdminSettingsPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const [busRes, drvRes, areasRes, seoRes, mediaRes] = await Promise.all([
    supabase.from("business_settings").select("*").limit(1).maybeSingle(),
    supabase.from("driver_profiles").select("*").limit(1).maybeSingle(),
    supabase.from("service_areas").select("*").order("sort_order", { ascending: true }),
    supabase.from("page_seo_settings").select("*"),
    supabase.from("media_library").select("id, title, public_url, category").order("created_at", { ascending: false }),
  ]);

  return (
    <AdminShell title="Driver, Business & SEO Settings" driverName={profile.full_name}>
      <SettingsAdminClient
        initialBusiness={busRes.data}
        initialDriver={drvRes.data}
        initialAreas={areasRes.data ?? []}
        initialSeo={seoRes.data ?? []}
        mediaItems={mediaRes.data ?? []}
      />
    </AdminShell>
  );
}
