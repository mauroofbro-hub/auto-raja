import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { getTodayIST } from "@/lib/utils";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action } = body;

    if (action === "add_ride") {
      const {
        rideDate,
        destinationId,
        destinationName,
        startingLocation,
        distanceKm,
        suggestedFare,
        actualFare,
        paymentMethod,
        bookingSource,
        notes,
      } = body;

      const fareNum = Number(actualFare);
      if (Number.isNaN(fareNum) || fareNum < 0) {
        return NextResponse.json({ error: "Invalid fare amount." }, { status: 400 });
      }
      if (!destinationName || typeof destinationName !== "string") {
        return NextResponse.json({ error: "Destination or ride label is required." }, { status: 400 });
      }

      const { data, error } = await session.supabase
        .from("rides")
        .insert({
          ride_date: rideDate || getTodayIST(),
          destination_id: destinationId || null,
          destination_name_snapshot: destinationName.trim(),
          starting_location_snapshot: startingLocation || "Mudipu",
          distance_km_snapshot: distanceKm ?? null,
          suggested_fare_snapshot: suggestedFare ?? null,
          actual_fare: fareNum,
          payment_method: paymentMethod === "upi" ? "upi" : "cash",
          booking_source: ["roadside", "phone", "whatsapp", "website", "regular"].includes(bookingSource)
            ? bookingSource
            : "roadside",
          notes: notes ? String(notes).trim() : null,
          is_completed: true,
        })
        .select("*")
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, ride: data });
    }

    if (action === "save_eod") {
      const { adjustmentDate, totalRides, totalCash, totalUpi, notes } = body;
      const targetDate = adjustmentDate || getTodayIST();
      const repRides = Number(totalRides);
      const repCash = Number(totalCash);
      const repUpi = Number(totalUpi);

      if (
        Number.isNaN(repRides) ||
        repRides < 0 ||
        Number.isNaN(repCash) ||
        repCash < 0 ||
        Number.isNaN(repUpi) ||
        repUpi < 0
      ) {
        return NextResponse.json({ error: "Totals must be non-negative numbers." }, { status: 400 });
      }

      // Query already-recorded individual rides for targetDate to prevent duplicate counting
      const { data: existingRides } = await session.supabase
        .from("rides")
        .select("actual_fare, payment_method")
        .eq("ride_date", targetDate)
        .eq("is_completed", true);

      const recCount = existingRides?.length ?? 0;
      const recCash = (existingRides ?? [])
        .filter((r) => r.payment_method === "cash")
        .reduce((s, r) => s + Number(r.actual_fare), 0);
      const recUpi = (existingRides ?? [])
        .filter((r) => r.payment_method === "upi")
        .reduce((s, r) => s + Number(r.actual_fare), 0);

      if (repRides < recCount || repCash < recCash || repUpi < recUpi) {
        return NextResponse.json(
          {
            error: `Reported totals cannot be less than already-recorded individual rides (${recCount} rides, ₹${recCash} Cash, ₹${recUpi} UPI).`,
          },
          { status: 400 }
        );
      }

      const deltaRides = repRides - recCount;
      const deltaCash = Number((repCash - recCash).toFixed(2));
      const deltaUpi = Number((repUpi - recUpi).toFixed(2));

      const { data, error } = await session.supabase
        .from("daily_adjustments")
        .upsert(
          {
            adjustment_date: targetDate,
            total_reported_rides: repRides,
            total_reported_cash: repCash,
            total_reported_upi: repUpi,
            recorded_individual_rides_count: recCount,
            recorded_individual_cash: recCash,
            recorded_individual_upi: recUpi,
            unrecorded_rides_delta: deltaRides,
            unrecorded_cash_delta: deltaCash,
            unrecorded_upi_delta: deltaUpi,
            notes: notes ? String(notes).trim() : null,
            updated_by: session.user.id,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "adjustment_date" }
        )
        .select("*")
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await session.supabase.from("audit_logs").insert({
        actor_id: session.user.id,
        action: "save_end_of_day",
        entity_type: "daily_adjustments",
        entity_id: data.id,
        details: { targetDate, repRides, repCash, repUpi, deltaRides, deltaCash, deltaUpi },
      });

      return NextResponse.json({ success: true, adjustment: data });
    }

    if (action === "update_booking_status") {
      const { bookingId, status } = body;
      if (!bookingId || !["pending", "confirmed", "completed", "cancelled", "declined"].includes(status)) {
        return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
      }
      const { error } = await session.supabase
        .from("booking_requests")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", bookingId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "add_expense") {
      const { expenseDate, category, amount, notes } = body;
      const amt = Number(amount);
      if (Number.isNaN(amt) || amt < 0) {
        return NextResponse.json({ error: "Invalid expense amount." }, { status: 400 });
      }
      if (!["fuel", "maintenance", "parking", "other"].includes(category)) {
        return NextResponse.json({ error: "Invalid expense category." }, { status: 400 });
      }
      const { data, error } = await session.supabase
        .from("expenses")
        .insert({
          expense_date: expenseDate || getTodayIST(),
          category,
          amount: amt,
          notes: notes ? String(notes).trim() : null,
        })
        .select("*")
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, expense: data });
    }

    if (action === "delete_expense") {
      const { expenseId } = body;
      const { error } = await session.supabase.from("expenses").delete().eq("id", expenseId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
