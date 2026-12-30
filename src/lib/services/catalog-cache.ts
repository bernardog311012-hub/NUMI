import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Read-only cache for PUBLIC non-personal catalog rows only (never user data!).
 * Short 5-minute revalidation avoids repeating identical catalog queries on every tab switch.
 */
function getPublicSupabase() {
  if (!isSupabaseConfigured()) return null;
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export const getCachedLearningCatalog = unstable_cache(
  async () => {
    const supabase = getPublicSupabase();
    if (!supabase) return { modules: [], lessons: [] };

    const [modRes, lessonRes] = await Promise.all([
      supabase
        .from("learning_modules")
        .select(
          "id, slug, title, subtitle, duration_minutes, order_index, color_token, icon_name, xp_reward"
        )
        .order("order_index", { ascending: true }),
      supabase.from("learning_lessons").select("id, module_id"),
    ]);

    return {
      modules: modRes.data ?? [],
      lessons: lessonRes.data ?? [],
    };
  },
  ["numi-learning-catalog"],
  { revalidate: 300 }
);

export const getCachedBadgeCatalog = unstable_cache(
  async () => {
    const supabase = getPublicSupabase();
    if (!supabase) return [];

    const { data } = await supabase
      .from("badges")
      .select("id, slug, title, description, color_token, icon_name, rule_key");

    return data ?? [];
  },
  ["numi-badge-catalog"],
  { revalidate: 300 }
);
