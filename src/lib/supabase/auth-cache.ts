import { cache } from "react";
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

export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser();
  const supabase = await getServerSupabase();
  if (!user || !supabase) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "display_name, birth_year, is_minor, parental_consent_status, pref_habit_reminders, pref_goal_alerts, hide_balances, created_at"
    )
    .eq("id", user.id)
    .single();

  return profile ?? null;
});
