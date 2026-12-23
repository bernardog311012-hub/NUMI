import { AppHeader } from "@/components/layout/app-header";
import { PageContentFallback } from "@/components/layout/page-content-fallback";
import { Suspense } from "react";
import { GoalsClient } from "@/components/features/goals/goals-client";
import { getTodaySP } from "@/lib/domain/finance";
import {
  enrichGoalsWithProgress,
  type GoalContributionRecord,
  type GoalRecord,
} from "@/lib/domain/goals";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function formatTodayISO(): string {
  const t = getTodaySP();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(
    t.getDate()
  ).padStart(2, "0")}`;
}

async function GoalsPageContent() {
  let goals: GoalRecord[] = [];
  let contributions: GoalContributionRecord[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient("metas");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const [goalsRes, contribRes] = await Promise.all([
        supabase
          .from("goals")
          .select(
            "id, title, target_amount_cents, deadline_date, visual_key, color_token, is_featured, status, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("goal_contributions")
          .select(
            "id, goal_id, amount_cents, note, contributed_on, created_at, goals(id, title)"
          )
          .eq("user_id", user.id)
          .order("contributed_on", { ascending: false })
          .order("created_at", { ascending: false }),
      ]);

      goals = (goalsRes.data ?? []) as GoalRecord[];
      contributions = (contribRes.data ?? []).map((row) => ({
        ...row,
        goals: Array.isArray(row.goals) ? row.goals[0] ?? null : row.goals,
      })) as GoalContributionRecord[];
    }
  }

  const enriched = enrichGoalsWithProgress(goals, contributions);
  const totalSavedCents = contributions.reduce(
    (sum, c) => sum + Number(c.amount_cents),
    0
  );

  return (
    <>
      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        <GoalsClient
          goals={enriched}
          contributions={contributions}
          totalSavedCents={totalSavedCents}
          todayISO={formatTodayISO()}
        />
      </main>
    </>
  );
}

export default function MetasPage() {
  return (
    <>
      <AppHeader title="Metas" subtitle="Seus objetivos em progresso" />
      <Suspense fallback={<PageContentFallback />}>
        <GoalsPageContent />
      </Suspense>
    </>
  );
}
