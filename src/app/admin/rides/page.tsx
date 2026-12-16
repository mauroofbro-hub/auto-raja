import React from "react";
import { requireAdminOrRedirect } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { RidesClient } from "@/components/admin/rides-client";
import { calculateEstimatedFare } from "@/lib/fare-engine";
import { getTodayIST } from "@/lib/utils";

export default async function AdminRidesPage() {
  const { supabase, profile } = await requireAdminOrRedirect();
  const todayIST = getTodayIST();

  const [destinationsRes, fareRes, ridesRes, eodRes] = await Promise.all([
    supabase
      .from("destinations")
      .select("id, name, starting_location, road_distance_km, pricing_method, fixed_fare")
      .eq("is_archived", false)
      .order("name", { ascending: true }),
    supabase
      .from("fare_settings")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("rides")
      .select("*")
      .order("ride_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(40),
    supabase
      .from("daily_adjustments")
      .select("*")
      .eq("adjustment_date", todayIST)
      .maybeSingle(),
  ]);

  const fareSettings = fareRes.data;
  const destinations = (destinationsRes.data ?? []).map((d) => {
    const est = fareSettings
      ? calculateEstimatedFare({
          distanceKm: Number(d.road_distance_km),
          pricingMethod: d.pricing_method,
          fixedFare: d.fixed_fare !== null ? Number(d.fixed_fare) : null,
          settings: {
            minimumFare: Number(fareSettings.minimum_fare),
            minimumFareDistanceKm: Number(fareSettings.minimum_fare_distance_km),
            perKmRate: Number(fareSettings.per_km_rate),
            roundingRule: fareSettings.rounding_rule,
          },
        }).estimatedFare
      : null;
    return { ...d, suggested_fare: est };
  });

  return (
    <AdminShell title="Rides & End-of-Day" driverName={profile.full_name}>
      <RidesClient
        destinations={destinations}
        initialRides={ridesRes.data ?? []}
        todayIST={todayIST}
        todayAdjustment={eodRes.data ?? null}
      />
    </AdminShell>
  );
}
