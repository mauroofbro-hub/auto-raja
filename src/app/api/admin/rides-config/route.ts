import { NextResponse } from "next/server";
import { getAdminSession, revalidateAllPublicPages } from "@/lib/supabase/admin-auth";

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action } = body;

    if (action === "upsert_destination") {
      const {
        id,
        name,
        name_kn,
        alternate_names,
        starting_location,
        category_id,
        road_distance_km,
        pricing_method,
        fixed_fare,
        landmark,
        description,
        image_url,
        google_maps_url,
        is_featured,
        is_active,
      } = body;

      const dist = Number(road_distance_km);
      if (!name || Number.isNaN(dist) || dist < 0) {
        return NextResponse.json(
          { error: "Valid destination name and non-negative distance are required." },
          { status: 400 }
        );
      }

      const fixedNum =
        pricing_method === "fixed" && fixed_fare !== "" && fixed_fare !== null
          ? Number(fixed_fare)
          : null;
      if (fixedNum !== null && (Number.isNaN(fixedNum) || fixedNum < 0)) {
        return NextResponse.json({ error: "Fixed fare cannot be negative." }, { status: 400 });
      }

      const altArray = Array.isArray(alternate_names)
        ? alternate_names
        : typeof alternate_names === "string"
        ? alternate_names
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

      const payload = {
        slug: toSlug(name),
        name: String(name).trim(),
        name_kn: name_kn ? String(name_kn).trim() : null,
        alternate_names: altArray,
        starting_location: starting_location || "Mudipu",
        category_id: category_id || null,
        road_distance_km: dist,
        pricing_method: pricing_method === "fixed" ? "fixed" : "distance",
        fixed_fare: fixedNum,
        landmark: landmark ? String(landmark).trim() : null,
        description: description ? String(description).trim() : null,
        image_url: image_url ? String(image_url).trim() : null,
        google_maps_url: google_maps_url ? String(google_maps_url).trim() : null,
        is_featured: Boolean(is_featured),
        is_active: is_active !== false,
        updated_at: new Date().toISOString(),
      };

      const res = id
        ? await session.supabase
            .from("destinations")
            .update(payload)
            .eq("id", id)
            .select("*, category:destination_categories(*)")
            .single()
        : await session.supabase
            .from("destinations")
            .insert(payload)
            .select("*, category:destination_categories(*)")
            .single();

      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true, destination: res.data });
    }

    if (action === "toggle_destination") {
      const { id, is_active, is_archived } = body;
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof is_active === "boolean") updates.is_active = is_active;
      if (typeof is_archived === "boolean") updates.is_archived = is_archived;

      const { error } = await session.supabase
        .from("destinations")
        .update(updates)
        .eq("id", id);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    if (action === "add_category") {
      const { name, name_kn, icon_name } = body;
      if (!name || !name_kn) {
        return NextResponse.json(
          { error: "Both English and Kannada category names are required." },
          { status: 400 }
        );
      }
      const { data, error } = await session.supabase
        .from("destination_categories")
        .insert({
          slug: toSlug(name),
          name: String(name).trim(),
          name_kn: String(name_kn).trim(),
          icon_name: icon_name || "map-pin",
          is_active: true,
        })
        .select("*")
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true, category: data });
    }

    if (action === "update_fares") {
      const {
        id,
        minimum_fare,
        minimum_fare_distance_km,
        per_km_rate,
        waiting_free_minutes,
        waiting_charge_per_min,
        additional_stop_charge,
        rounding_rule,
        note,
      } = body;

      const minFare = Number(minimum_fare);
      const minDist = Number(minimum_fare_distance_km);
      const perKm = Number(per_km_rate);
      const waitFree = Number(waiting_free_minutes ?? 15);
      const waitRate = Number(waiting_charge_per_min ?? 0);
      const stopCharge = Number(additional_stop_charge ?? 0);

      if (
        [minFare, minDist, perKm, waitFree, waitRate, stopCharge].some(
          (n) => Number.isNaN(n) || n < 0
        )
      ) {
        return NextResponse.json(
          { error: "All fare values must be zero or positive numbers." },
          { status: 400 }
        );
      }

      const payload = {
        minimum_fare: minFare,
        minimum_fare_distance_km: minDist,
        per_km_rate: perKm,
        waiting_free_minutes: waitFree,
        waiting_charge_per_min: waitRate,
        additional_stop_charge: stopCharge,
        rounding_rule: ["nearest_5", "nearest_10", "ceil_5", "exact"].includes(rounding_rule)
          ? rounding_rule
          : "nearest_5",
        updated_at: new Date().toISOString(),
        updated_by: session.user.id,
      };

      const res = id
        ? await session.supabase.from("fare_settings").update(payload).eq("id", id).select("*").single()
        : await session.supabase.from("fare_settings").insert(payload).select("*").single();

      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });

      await session.supabase.from("fare_change_history").insert({
        minimum_fare: minFare,
        minimum_fare_distance_km: minDist,
        per_km_rate: perKm,
        rounding_rule: payload.rounding_rule,
        note: note ? String(note).trim() : null,
        changed_by: session.user.id,
      });

      revalidateAllPublicPages();
      return NextResponse.json({ success: true, fareSettings: res.data });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
