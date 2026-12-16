import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/data/public-data";
import {
  calculateEstimatedFare,
  type ReturnOption,
  type TripType,
} from "@/lib/fare-engine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      destinationId,
      tripType = "one_way",
      returnOption = "wait_and_return",
      waitingEnabled = false,
      waitingMinutes = 0,
      additionalStopsCount = 0,
    } = body as {
      destinationId?: string;
      tripType?: TripType;
      returnOption?: ReturnOption;
      waitingEnabled?: boolean;
      waitingMinutes?: number;
      additionalStopsCount?: number;
    };

    if (!destinationId || typeof destinationId !== "string") {
      return NextResponse.json(
        { error: "Please select a valid destination." },
        { status: 400 }
      );
    }

    if (tripType !== "one_way" && tripType !== "round_trip") {
      return NextResponse.json(
        { error: "Invalid trip type." },
        { status: 400 }
      );
    }

    const safeWaitingMinutes =
      typeof waitingMinutes === "number" && waitingMinutes >= 0 && waitingMinutes <= 720
        ? waitingMinutes
        : 0;

    const siteData = await getPublicSiteData();
    const destination = siteData.destinations.find((d) => d.id === destinationId);

    if (!destination) {
      return NextResponse.json(
        { error: "Destination not found or currently inactive." },
        { status: 404 }
      );
    }

    const result = calculateEstimatedFare({
      distanceKm: Number(destination.road_distance_km),
      pricingMethod: destination.pricing_method,
      fixedFare:
        destination.fixed_fare !== null ? Number(destination.fixed_fare) : null,
      tripType,
      returnOption,
      waitingEnabled: Boolean(waitingEnabled),
      waitingMinutes: Boolean(waitingEnabled) ? safeWaitingMinutes : 0,
      additionalStopsCount:
        typeof additionalStopsCount === "number" && additionalStopsCount > 0
          ? Math.min(additionalStopsCount, 5)
          : 0,
      settings: {
        minimumFare: Number(siteData.fareSettings.minimum_fare),
        minimumFareDistanceKm: Number(siteData.fareSettings.minimum_fare_distance_km),
        perKmRate: Number(siteData.fareSettings.per_km_rate),
        roundingRule: siteData.fareSettings.rounding_rule,
        waitingFreeMinutes: siteData.fareSettings.waiting_free_minutes ?? 15,
        waitingChargePerMin: siteData.fareSettings.waiting_charge_per_min ?? 0,
        nightChargeMultiplier: siteData.fareSettings.night_charge_multiplier ?? 1,
        additionalStopCharge: siteData.fareSettings.additional_stop_charge ?? 0,
      },
    });

    return NextResponse.json({
      destination: {
        id: destination.id,
        name: destination.name,
        name_kn: destination.name_kn,
        starting_location: destination.starting_location,
        road_distance_km: destination.road_distance_km,
        pricing_method: destination.pricing_method,
      },
      fare: result,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate fare at this time." },
      { status: 500 }
    );
  }
}
