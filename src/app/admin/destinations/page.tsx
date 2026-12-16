import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { DestinationsAdminClient } from "@/components/admin/destinations-admin-client";

export default async function AdminDestinationsPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const [destRes, catRes] = await Promise.all([
    supabase
      .from("destinations")
      .select("*, category:destination_categories(*)")
      .order("name", { ascending: true }),
    supabase
      .from("destination_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <AdminShell title="Destinations & Categories" driverName={profile.full_name}>
      <DestinationsAdminClient
        initialDestinations={destRes.data ?? []}
        initialCategories={catRes.data ?? []}
      />
    </AdminShell>
  );
}
