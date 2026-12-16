import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const category = String(formData.get("category") || "other");
    const title = String(formData.get("title") || file?.name || "Uploaded Image");
    const altText = String(formData.get("alt_text") || "");

    if (!file) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop() || "jpg";
    const storagePath = `${category}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await session.supabase.storage
      .from("public-assets")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 });
    }

    const { data: pub } = session.supabase.storage
      .from("public-assets")
      .getPublicUrl(storagePath);

    const { data: mediaRow, error: dbErr } = await session.supabase
      .from("media_library")
      .insert({
        title,
        file_name: file.name,
        storage_path: storagePath,
        public_url: pub.publicUrl,
        category,
        alt_text: altText || title,
        mime_type: file.type,
        size_bytes: file.size,
      })
      .select("*")
      .single();

    if (dbErr) {
      return NextResponse.json({ error: dbErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, media: mediaRow });
  } catch {
    return NextResponse.json({ error: "Failed to upload media." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await request.json();
    const { data: item } = await session.supabase
      .from("media_library")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!item) {
      return NextResponse.json({ error: "Media item not found." }, { status: 404 });
    }

    // Prevent deleting images still used on the website
    const [busRes, drvRes, cntRes, destRes, srvRes] = await Promise.all([
      session.supabase.from("business_settings").select("logo_url").limit(1).maybeSingle(),
      session.supabase.from("driver_profiles").select("photo_url, vehicle_photo_url").limit(1).maybeSingle(),
      session.supabase.from("website_content").select("about_hero_image_url, about_story_image_url").limit(1).maybeSingle(),
      session.supabase.from("destinations").select("id").eq("image_url", item.public_url).limit(1),
      session.supabase.from("services").select("id").eq("image_url", item.public_url).limit(1),
    ]);

    const inUse =
      busRes.data?.logo_url === item.public_url ||
      drvRes.data?.photo_url === item.public_url ||
      drvRes.data?.vehicle_photo_url === item.public_url ||
      cntRes.data?.about_hero_image_url === item.public_url ||
      cntRes.data?.about_story_image_url === item.public_url ||
      (destRes.data?.length ?? 0) > 0 ||
      (srvRes.data?.length ?? 0) > 0;

    if (inUse) {
      return NextResponse.json(
        { error: "This image is currently in use on the website. Replace it before deleting." },
        { status: 409 }
      );
    }

    await session.supabase.storage.from("public-assets").remove([item.storage_path]);
    await session.supabase.from("media_library").delete().eq("id", id);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete media." }, { status: 500 });
  }
}
