import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { MediaLibraryClient } from "@/components/admin/media-library-client";

export default async function AdminMediaPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const { data: items } = await supabase
    .from("media_library")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <AdminShell title="Media Library" driverName={profile.full_name}>
      <MediaLibraryClient initialMedia={items ?? []} />
    </AdminShell>
  );
}
