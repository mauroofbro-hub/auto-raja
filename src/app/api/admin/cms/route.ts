import { NextResponse } from "next/server";
import { getAdminSession, revalidateAllPublicPages } from "@/lib/supabase/admin-auth";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile || !session.supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action } = body;

    if (action === "update_website_content") {
      const { id, ...fields } = body;
      delete fields.action;
      const payload = { ...fields, updated_at: new Date().toISOString() };
      const res = id
        ? await session.supabase.from("website_content").update(payload).eq("id", id)
        : await session.supabase.from("website_content").insert(payload);
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    if (action === "upsert_service") {
      const { id, title, title_kn, description, description_kn, icon_name, image_url, is_active, is_featured, sort_order } = body;
      const slug = String(title || "service")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const payload = {
        slug,
        title,
        title_kn: title_kn || title,
        description,
        description_kn: description_kn || description,
        icon_name: icon_name || "car",
        image_url: image_url || null,
        is_active: is_active !== false,
        is_featured: is_featured !== false,
        sort_order: Number(sort_order) || 0,
        updated_at: new Date().toISOString(),
      };
      const res = id
        ? await session.supabase.from("services").update(payload).eq("id", id).select("*").single()
        : await session.supabase.from("services").insert(payload).select("*").single();
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true, service: res.data });
    }

    if (action === "upsert_review") {
      const { id, customer_name, area, rating, comment, comment_kn, is_approved, is_visible } = body;
      const payload = {
        customer_name,
        area: area || null,
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment,
        comment_kn: comment_kn || null,
        is_approved: Boolean(is_approved),
        is_visible: Boolean(is_visible),
      };
      const res = id
        ? await session.supabase.from("customer_reviews").update(payload).eq("id", id).select("*").single()
        : await session.supabase.from("customer_reviews").insert(payload).select("*").single();
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true, review: res.data });
    }

    if (action === "update_driver_profile") {
      const { id, ...fields } = body;
      delete fields.action;
      const payload = { ...fields, updated_at: new Date().toISOString() };
      const res = id
        ? await session.supabase.from("driver_profiles").update(payload).eq("id", id)
        : await session.supabase.from("driver_profiles").insert(payload);
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    if (action === "update_business_settings") {
      const { id, ...fields } = body;
      delete fields.action;
      const payload = { ...fields, updated_at: new Date().toISOString() };
      const res = id
        ? await session.supabase.from("business_settings").update(payload).eq("id", id)
        : await session.supabase.from("business_settings").insert(payload);
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    if (action === "add_service_area") {
      const { name, name_kn } = body;
      const { data, error } = await session.supabase
        .from("service_areas")
        .insert({ name, name_kn: name_kn || null, is_active: true })
        .select("*")
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true, area: data });
    }

    if (action === "toggle_service_area") {
      const { id, is_active } = body;
      const { error } = await session.supabase
        .from("service_areas")
        .update({ is_active })
        .eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    if (action === "upsert_seo") {
      const { page_key, seo_title, meta_description, og_title, og_description, og_image_url, is_indexable } = body;
      const { error } = await session.supabase
        .from("page_seo_settings")
        .upsert(
          {
            page_key,
            seo_title,
            meta_description,
            og_title: og_title || null,
            og_description: og_description || null,
            og_image_url: og_image_url || null,
            is_indexable: is_indexable !== false,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "page_key" }
        );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidateAllPublicPages();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
