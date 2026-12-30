import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// React cache is scoped to the current server render.
export const loadProfileSummary = cache(async (userId: string) => {
  const supabase = await createClient("profile-summary");
  const { data } = await supabase
    .from("profiles")
    .select("display_name, hide_balances")
    .eq("id", userId)
    .single();
  return data;
});
