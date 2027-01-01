import type { SupabaseClient } from "@supabase/supabase-js";
import { computeEvolution } from "@/lib/domain/gamification";
import {
  getCachedBadgeCatalog,
  getCachedLearningCatalog,
} from "./catalog-cache";
import { getTodaySP, toISODate } from "@/lib/domain/finance";

export interface PrefetchedEvolutionData {
  transactions?: {
    type: "income" | "expense";
    amount_cents: number;
    occurred_on: string;
  }[];
  goalsCount?: number;
  contributions?: {
    amount_cents: number;
    contributed_on: string;
  }[];
}

/**
 * Loads user evolution with minimal parallel queries.
 * Reuses cached public catalogs (zero user data) and accepts optional
 * already-fetched user data so dashboard `/` executes zero duplicate queries.
 *
 * Plan gating: Gratuito recebe apenas os últimos 30 dias de transações.
 * Plus/Family recebem o histórico completo.
 */
export async function loadUserEvolution(
  supabase: SupabaseClient,
  userId: string,
  prefetched?: PrefetchedEvolutionData,
  plan?: string | null
) {
  const isFree = plan === "free";
  const thirtyDaysAgo = isFree ? toISODate(new Date(getTodaySP().getFullYear(), getTodaySP().getMonth(), getTodaySP().getDate() - 29)) : null;

  const [
    txRes,
    goalsRes,
    contribRes,
    progRes,
    learningCatalog,
    badgeCatalog,
  ] = await Promise.all([
    prefetched?.transactions
      ? Promise.resolve({ data: prefetched.transactions })
      : (async () => {
          const query = supabase
            .from("transactions")
            .select("type, amount_cents, occurred_on")
            .eq("user_id", userId);
          if (isFree && thirtyDaysAgo) {
            return query.gte("occurred_on", thirtyDaysAgo);
          }
          return query;
        })(),
    prefetched?.goalsCount !== undefined
      ? Promise.resolve({ count: prefetched.goalsCount })
      : supabase
          .from("goals")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),
    prefetched?.contributions
      ? Promise.resolve({ data: prefetched.contributions })
      : supabase
          .from("goal_contributions")
          .select("amount_cents, contributed_on")
          .eq("user_id", userId),
    supabase
      .from("user_lesson_progress")
      .select("lesson_id, completed_at")
      .eq("user_id", userId),
    // Fallback gracefully to authenticated client if catalog cache returns empty under RLS
    getCachedLearningCatalog().then(async (cached) => {
      if (cached.modules.length > 0) return cached;
      const [mRes, lRes] = await Promise.all([
        supabase
          .from("learning_modules")
          .select(
            "id, slug, title, subtitle, duration_minutes, order_index, color_token, icon_name, xp_reward"
          )
          .order("order_index", { ascending: true }),
        supabase.from("learning_lessons").select("id, module_id"),
      ]);
      return { modules: mRes.data ?? [], lessons: lRes.data ?? [] };
    }),
    getCachedBadgeCatalog().then(async (cached) => {
      if (cached.length > 0) return cached;
      const { data } = await supabase
        .from("badges")
        .select(
          "id, slug, title, description, color_token, icon_name, rule_key"
        );
      return data ?? [];
    }),
  ]);

  const moduleById = new Map<string, { slug: string; xpReward: number }>();
  for (const m of learningCatalog.modules) {
    moduleById.set(m.id, { slug: m.slug, xpReward: Number(m.xp_reward ?? 100) });
  }
  const lessonToModule = new Map<string, { slug: string; xpReward: number }>();
  for (const l of learningCatalog.lessons) {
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
    badgeCatalog,
  });
}
