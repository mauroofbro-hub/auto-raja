import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { FinancesClient } from "@/components/admin/finances-client";
import { getTodayIST } from "@/lib/utils";

export default async function AdminFinancesPage() {
  const { supabase, profile } = await requireAdminOrRedirect();
  const todayIST = getTodayIST();
  const monthStart = `${todayIST.slice(0, 7)}-01`;

  const [ridesRes, adjRes, expensesRes] = await Promise.all([
    supabase
      .from("rides")
      .select("ride_date, actual_fare, payment_method")
      .gte("ride_date", monthStart)
      .eq("is_completed", true),
    supabase
      .from("daily_adjustments")
      .select("adjustment_date, unrecorded_cash_delta, unrecorded_upi_delta")
      .gte("adjustment_date", monthStart),
    supabase
      .from("expenses")
      .select("*")
      .gte("expense_date", monthStart)
      .order("expense_date", { ascending: false }),
  ]);

  const rides = ridesRes.data ?? [];
  const adjustments = adjRes.data ?? [];
  const expenses = expensesRes.data ?? [];

  let monthCash = 0;
  let monthUpi = 0;
  for (const r of rides) {
    if (r.payment_method === "upi") monthUpi += Number(r.actual_fare);
    else monthCash += Number(r.actual_fare);
  }
  for (const a of adjustments) {
    monthCash += Number(a.unrecorded_cash_delta);
    monthUpi += Number(a.unrecorded_upi_delta);
  }

  const monthEarnings = monthCash + monthUpi;
  const monthExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <AdminShell title="Earnings & Expenses" driverName={profile.full_name}>
      <FinancesClient
        todayIST={todayIST}
        monthEarnings={monthEarnings}
        monthCash={monthCash}
        monthUpi={monthUpi}
        monthExpenses={monthExpenses}
        initialExpenses={expenses}
      />
    </AdminShell>
  );
}
