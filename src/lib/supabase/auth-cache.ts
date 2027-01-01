import { cache } from "react";
import { unstable_cache } from "next/cache";
import { isSupabaseConfigured } from "./config";
import { createClient } from "./server";

/**
 * Per-request deduplicated Supabase client & user lookup.
 * Eliminates duplicate auth.getUser() HTTPS round-trips across layout.tsx and page.tsx
 * within the same React Server Component render pass.
 */
export const getServerSupabase = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  return createClient();
});

export const getCurrentUser = cache(async () => {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ?? null;
});

/**
 * Per-request profile lookup (deduped via React cache()).
 * Selects only the columns actually consumed by the app shell & dashboard.
 */
export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser();
  const supabase = await getServerSupabase();
  if (!user || !supabase) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, display_name, hide_balances")
    .eq("id", user.id)
    .single();

  return profile ?? null;
});

/**
 * Cross-request cached profile (unstable_cache). Avoids a Supabase round-trip
 * on every client-side navigation between app-group pages. 60s revalidation is
 * enough to stay fresh while eliminating redundant profile fetches.
 */
export const getCurrentProfileCached = unstable_cache(
  async (userId: string) => {
    const supabase = await getServerSupabase();
    if (!supabase) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("plan, display_name, hide_balances")
      .eq("id", userId)
      .single();

    return profile ?? null;
  },
  ["numi-profile"],
  { revalidate: 60 }
);

/**
 * Per-request profile lookup with ALL columns (used by the perfil page).
 * Kept separate from getCurrentProfile to avoid over-fetching in the shell.
 */
export const getCurrentProfileFull = cache(async () => {
  const user = await getCurrentUser();
  const supabase = await getServerSupabase();
  if (!user || !supabase) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "plan, display_name, birth_year, is_minor, parental_consent_status, pref_habit_reminders, pref_goal_alerts, hide_balances, created_at"
    )
    .eq("id", user.id)
    .single();

  return profile ?? null;
});
