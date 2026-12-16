import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { FaresAdminClient } from "@/components/admin/fares-admin-client";

export default async function AdminFaresPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const [fareRes, historyRes] = await Promise.all([
    supabase
      .from("fare_settings")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("fare_change_history")
      .select("*")
      .order("changed_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <AdminShell title="Fare Settings & Pricing" driverName={profile.full_name}>
      <FaresAdminClient
        initialSettings={fareRes.data}
        history={historyRes.data ?? []}
      />
    </AdminShell>
  );
}
