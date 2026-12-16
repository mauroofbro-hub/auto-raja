import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { BookingsClient } from "@/components/admin/bookings-client";

export default async function AdminBookingsPage() {
  const { supabase, profile } = await requireAdminOrRedirect();

  const { data: bookings } = await supabase
    .from("booking_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AdminShell title="Advance Bookings" driverName={profile.full_name}>
      <BookingsClient initialBookings={bookings ?? []} />
    </AdminShell>
  );
}
