import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { ReportsClient } from "@/components/admin/reports-client";

export default async function AdminReportsPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const [ridesRes, adjRes, expensesRes] = await Promise.all([
    supabase
      .from("rides")
      .select("ride_date, destination_name_snapshot, actual_fare, payment_method, booking_source")
      .eq("is_completed", true)
      .order("ride_date", { ascending: false })
      .limit(500),
    supabase
      .from("daily_adjustments")
      .select("adjustment_date, unrecorded_rides_delta, unrecorded_cash_delta, unrecorded_upi_delta")
      .order("adjustment_date", { ascending: false })
      .limit(180),
    supabase
      .from("expenses")
      .select("expense_date, category, amount")
      .order("expense_date", { ascending: false })
      .limit(500),
  ]);

  return (
    <AdminShell title="Reports & CSV Export" driverName={profile.full_name}>
      <ReportsClient
        rides={ridesRes.data ?? []}
        adjustments={adjRes.data ?? []}
        expenses={expensesRes.data ?? []}
      />
    </AdminShell>
  );
}
