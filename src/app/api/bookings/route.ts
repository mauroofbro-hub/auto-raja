import { NextResponse } from "next/server";
import { createServerSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getTodayIST } from "@/lib/utils";

// Simple in-memory rate limiter per IP (5 requests / 60s)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = rateLimitMap.get(ip);
  if (!existing || existing.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (existing.count >= 5) {
    return false;
  }
  existing.count += 1;
  return true;
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute or call the driver directly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      pickupLocation,
      destinationId,
      destinationName,
      customDestination,
      tripType = "one_way",
      rideDate,
      pickupTime,
      waitingEnabled = false,
      waitingDurationMinutes = 0,
      returnOption,
      returnDate,
      returnTime,
      estimatedFare,
      estimatedDistanceKm,
      notes,
    } = body;

    if (!customerName || typeof customerName !== "string" || customerName.trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    const phoneDigits = String(customerPhone || "").replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (!pickupLocation || typeof pickupLocation !== "string" || !pickupLocation.trim()) {
      return NextResponse.json(
        { error: "Please enter a pickup location." },
        { status: 400 }
      );
    }

    const finalDestinationName = (destinationName || customDestination || "").trim();
    if (!finalDestinationName) {
      return NextResponse.json(
        { error: "Please select or enter a destination." },
        { status: 400 }
      );
    }

    const todayIST = getTodayIST();
    if (rideDate && String(rideDate) < todayIST) {
      return NextResponse.json(
        { error: "Ride date cannot be in the past." },
        { status: 400 }
      );
    }

    if (tripType === "round_trip" && returnOption === "return_later") {
      if (!returnDate || !returnTime) {
        return NextResponse.json(
          { error: "Please provide both return date and return pickup time for Return Later." },
          { status: 400 }
        );
      }
      if (rideDate && String(returnDate) < String(rideDate)) {
        return NextResponse.json(
          { error: "Return date cannot be earlier than the ride date." },
          { status: 400 }
        );
      }
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database is not configured yet. Please contact the driver directly via WhatsApp or Call.",
        },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Unable to connect to database." },
        { status: 503 }
      );
    }

    const preferredDatetime =
      rideDate && pickupTime
        ? new Date(`${rideDate}T${pickupTime}:00+05:30`).toISOString()
        : null;

    const { data, error } = await supabase
      .from("booking_requests")
      .insert({
        customer_name: customerName.trim(),
        customer_phone: phoneDigits,
        pickup_location: pickupLocation.trim(),
        destination_id: destinationId || null,
        destination_name: finalDestinationName,
        custom_destination: customDestination ? String(customDestination).trim() : null,
        trip_type: tripType === "round_trip" ? "round_trip" : "one_way",
        ride_date: rideDate || todayIST,
        pickup_time: pickupTime || null,
        preferred_datetime: preferredDatetime,
        waiting_enabled: Boolean(waitingEnabled),
        waiting_duration_minutes: Boolean(waitingEnabled)
          ? Number(waitingDurationMinutes) || 0
          : 0,
        return_option: tripType === "round_trip" ? returnOption || "wait_and_return" : null,
        return_date:
          tripType === "round_trip" && returnOption === "return_later"
            ? returnDate
            : null,
        return_time:
          tripType === "round_trip" && returnOption === "return_later"
            ? returnTime
            : null,
        estimated_fare:
          typeof estimatedFare === "number" ? estimatedFare : null,
        estimated_distance_km:
          typeof estimatedDistanceKm === "number" ? estimatedDistanceKm : null,
        notes: notes ? String(notes).trim() : null,
        status: "pending",
      })
      .select("id, status, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to save ride request. Please call or WhatsApp the driver." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      request: data,
      message:
        "Your ride request has been submitted (Pending Confirmation). The driver will confirm availability and final fare.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
