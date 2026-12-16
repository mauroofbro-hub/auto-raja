import { NextResponse } from "next/server";
import { getAdminSession, revalidateAllPublicPages } from "@/lib/supabase/admin-auth";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { status, note } = await request.json();
    if (!["available", "on_ride", "offline"].includes(status)) {
      return NextResponse.json({ error: "Invalid availability status" }, { status: 400 });
    }

    const { data: existing } = await session.supabase
      .from("availability_status")
      .select("id")
      .limit(1)
      .maybeSingle();

    const payload = {
      status,
      note: note ?? null,
      updated_at: new Date().toISOString(),
      updated_by: session.user.id,
    };

    const { error } = existing
      ? await session.supabase
          .from("availability_status")
          .update(payload)
          .eq("id", existing.id)
      : await session.supabase.from("availability_status").insert(payload);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidateAllPublicPages();
    return NextResponse.json({ success: true, status, updated_at: payload.updated_at });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
