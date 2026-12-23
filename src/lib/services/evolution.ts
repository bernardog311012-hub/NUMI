import type { SupabaseClient } from "@supabase/supabase-js";
import { computeEvolution } from "@/lib/domain/gamification";

export async function loadUserEvolution(
  supabase: SupabaseClient,
  userId: string
) {
  const [txRes, goalsRes, contribRes, progRes, badgeRes] =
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
        .select("completed_at, learning_lessons(learning_modules(slug, xp_reward))")
        .eq("user_id", userId),
      supabase
        .from("badges")
        .select("id, slug, title, description, color_token, icon_name, rule_key"),
    ]);

  let completedLessons = (progRes.data ?? []).map((row) => {
    const lesson = Array.isArray(row.learning_lessons)
      ? row.learning_lessons[0]
      : row.learning_lessons;
    const module = lesson?.learning_modules;
    const info = Array.isArray(module) ? module[0] : module;
    return {
      completed_at: row.completed_at,
      moduleSlug: info?.slug ?? "",
      xpReward: Number(info?.xp_reward ?? 100),
    };
  });

  // Preserve the original lookup if the embedded relationship is unavailable.
  if (progRes.error) {
    const [progress, lessons, modules] = await Promise.all([
      supabase.from("user_lesson_progress")
        .select("lesson_id, completed_at").eq("user_id", userId),
      supabase.from("learning_lessons").select("id, module_id"),
      supabase.from("learning_modules").select("id, slug, xp_reward"),
    ]);
    const moduleById = new Map((modules.data ?? []).map((m) => [m.id, m]));
    const lessonById = new Map((lessons.data ?? []).map((l) => [l.id, l.module_id]));
    completedLessons = (progress.data ?? []).map((row) => {
      const moduleId = lessonById.get(row.lesson_id);
      const module = moduleId ? moduleById.get(moduleId) : undefined;
      return {
        completed_at: row.completed_at,
        moduleSlug: module?.slug ?? "",
        xpReward: Number(module?.xp_reward ?? 100),
      };
    });
  }

  return computeEvolution({
    transactions: txRes.data ?? [],
    goalsCount: goalsRes.count ?? 0,
    contributions: contribRes.data ?? [],
    completedLessons,
    badgeCatalog: badgeRes.data ?? [],
  });
}
