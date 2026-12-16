import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { createServerSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function getAdminSession() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const, user: null, profile: null, supabase: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false as const, user: null, profile: null, supabase: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true as const, user: null, profile: null, supabase };
  }

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    return { configured: true as const, user: null, profile: null, supabase };
  }

  return { configured: true as const, user, profile, supabase };
}

export async function requireAdminOrRedirect() {
  await connection();
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.profile) {
    redirect("/admin/login");
  }
  return session;
}

export function revalidateAllPublicPages() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/destinations");
  revalidatePath("/fare-calculator");
  revalidatePath("/services");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/sitemap.xml");
}
