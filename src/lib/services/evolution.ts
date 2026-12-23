import type { SupabaseClient } from "@supabase/supabase-js";
import { computeEvolution } from "@/lib/domain/gamification";

export async function loadUserEvolution(
  supabase: SupabaseClient,
  userId: string
) {
  const [txRes, goalsRes, contribRes, progRes, lessonsRes, modsRes, badgeRes] =
    await Promise.all([
      supabase
        .from("transactions")
        .select("type, amount_cents, occurred_on")
        .eq("user_id", userId),
      supabase
        .from("goals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId),
      supabase
        .from("goal_contributions")
        .select("amount_cents, contributed_on")
        .eq("user_id", userId),
      supabase
        .from("user_lesson_progress")
        .select("lesson_id, completed_at")
        .eq("user_id", userId),
      supabase.from("learning_lessons").select("id, module_id"),
      supabase.from("learning_modules").select("id, slug, xp_reward"),
      supabase
        .from("badges")
        .select("id, slug, title, description, color_token, icon_name, rule_key"),
    ]);

  const moduleById = new Map<string, { slug: string; xpReward: number }>();
  for (const m of modsRes.data ?? []) {
    moduleById.set(m.id, { slug: m.slug, xpReward: Number(m.xp_reward ?? 100) });
  }

  const lessonToModule = new Map<string, { slug: string; xpReward: number }>();
  for (const l of lessonsRes.data ?? []) {
    const info = moduleById.get(l.module_id);
    if (info) lessonToModule.set(l.id, info);
  }

  const completedLessons = (progRes.data ?? []).map((row) => {
    const info = lessonToModule.get(row.lesson_id);
    return {
      completed_at: row.completed_at,
      moduleSlug: info?.slug ?? "",
      xpReward: info?.xpReward ?? 100,
    };
  });

  return computeEvolution({
    transactions: txRes.data ?? [],
    goalsCount: goalsRes.count ?? 0,
    contributions: contribRes.data ?? [],
    completedLessons,
    badgeCatalog: badgeRes.data ?? [],
  });
}
