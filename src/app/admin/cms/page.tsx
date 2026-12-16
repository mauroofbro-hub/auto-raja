import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { CmsAdminClient } from "@/components/admin/cms-admin-client";

export default async function AdminCmsPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const [contentRes, servicesRes, reviewsRes, mediaRes] = await Promise.all([
    supabase.from("website_content").select("*").limit(1).maybeSingle(),
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase.from("customer_reviews").select("*").order("created_at", { ascending: false }),
    supabase.from("media_library").select("id, title, public_url, category").order("created_at", { ascending: false }),
  ]);

  return (
    <AdminShell title="Website Management (CMS)" driverName={profile.full_name}>
      <CmsAdminClient
        initialContent={contentRes.data}
        initialServices={servicesRes.data ?? []}
        initialReviews={reviewsRes.data ?? []}
        mediaItems={mediaRes.data ?? []}
      />
    </AdminShell>
  );
}
