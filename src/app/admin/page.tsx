import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { DashboardOverviewClient } from "@/components/admin/dashboard-overview-client";
import { getTodayIST } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const { supabase, profile } = await requireAdminOrRedirect();
  const todayIST = getTodayIST();

  // Build last 7 IST dates
  const last7Dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    last7Dates.push(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(d)
    );
  }
  const startDate = last7Dates[0];

  const [
    ridesRes,
    adjustmentsRes,
    expensesRes,
    pendingBookingsRes,
    availabilityRes,
    recentRidesRes,
  ] = await Promise.all([
    supabase
      .from("rides")
      .select("ride_date, actual_fare, is_completed")
      .gte("ride_date", startDate)
      .eq("is_completed", true),
    supabase
      .from("daily_adjustments")
      .select("adjustment_date, unrecorded_rides_delta, unrecorded_cash_delta, unrecorded_upi_delta")
      .gte("adjustment_date", startDate),
    supabase
      .from("expenses")
      .select("expense_date, amount")
      .eq("expense_date", todayIST),
    supabase
      .from("booking_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("availability_status")
      .select("status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("rides")
      .select("id, ride_date, ride_time, destination_name_snapshot, actual_fare, payment_method, booking_source")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const rides = ridesRes.data ?? [];
  const adjustments = adjustmentsRes.data ?? [];
  const todayExpensesList = expensesRes.data ?? [];

  const earningsByDate = new Map<string, number>();
  last7Dates.forEach((dt) => earningsByDate.set(dt, 0));

  let todayRidesCount = 0;
  for (const r of rides) {
    const prev = earningsByDate.get(r.ride_date) ?? 0;
    earningsByDate.set(r.ride_date, prev + Number(r.actual_fare));
    if (r.ride_date === todayIST) todayRidesCount += 1;
  }
  for (const adj of adjustments) {
    const prev = earningsByDate.get(adj.adjustment_date) ?? 0;
    const delta =
      Number(adj.unrecorded_cash_delta) + Number(adj.unrecorded_upi_delta);
    earningsByDate.set(adj.adjustment_date, prev + delta);
    if (adj.adjustment_date === todayIST) {
      todayRidesCount += Number(adj.unrecorded_rides_delta);
    }
  }

  const todayEarnings = earningsByDate.get(todayIST) ?? 0;
  const todayExpenses = todayExpensesList.reduce(
    (sum, e) => sum + Number(e.amount),
    0
  );
  const todayNet = todayEarnings - todayExpenses;

  const sevenDayChart = last7Dates.map((dt) => ({
    date: dt,
    label: dt.slice(5),
    earnings: earningsByDate.get(dt) ?? 0,
  }));

  return (
    <AdminShell title="Dashboard" driverName={profile.full_name}>
      <DashboardOverviewClient
        todayEarnings={todayEarnings}
        todayRidesCount={todayRidesCount}
        todayExpenses={todayExpenses}
        todayNet={todayNet}
        pendingBookingsCount={pendingBookingsRes.count ?? 0}
        initialAvailability={{
          status: availabilityRes.data?.status ?? "available",
          updated_at: availabilityRes.data?.updated_at ?? "",
        }}
        sevenDayChart={sevenDayChart}
        recentRides={recentRidesRes.data ?? []}
      />
    </AdminShell>
  );
}
