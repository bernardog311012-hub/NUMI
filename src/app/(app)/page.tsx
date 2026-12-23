import Link from "next/link";
import {
  ArrowRight,
  ShoppingBag,
  TrendingUp,
  Trophy,
  Wallet,
} from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Card, CardTile } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import {
  buildCategoryBreakdown,
  buildLast6MonthsSeries,
  getPeriodRange,
  getTodaySP,
  summarizeTransactions,
  type MonthlyPoint,
  type TransactionRecord,
} from "@/lib/domain/finance";
import {
  enrichGoalsWithProgress,
  pickFeaturedGoal,
  type GoalContributionRecord,
  type GoalRecord,
} from "@/lib/domain/goals";
import { loadUserEvolution } from "@/lib/services/evolution";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

const COLOR_HEX: Record<string, string> = {
  lavender: "#C4B0F3",
  peach: "#F7B199",
  mint: "#6ECBA7",
  yellow: "#F6C453",
};

const COLOR_BG: Record<string, string> = {
  lavender: "bg-lavender",
  peach: "bg-peach",
  mint: "bg-mint",
  yellow: "bg-yellow",
};

function buildChartPath(series: MonthlyPoint[]) {
  const maxVal = Math.max(100, ...series.map((s) => s.netCents));
  const minVal = Math.min(0, ...series.map((s) => s.netCents));
  const span = Math.max(100, maxVal - minVal);
  const width = 304;
  const step = width / Math.max(1, series.length - 1);

  const pts = series.map((item, idx) => {
    const x = 8 + idx * step;
    const normalized = (item.netCents - minVal) / span;
    const y = 92 - normalized * 74;
    return { x, y, ...item };
  });

  const line = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${pts[pts.length - 1]?.x.toFixed(1) ?? 312},96 L8,96 Z`;

  return { pts, line, area };
}

function buildConicGradient(items: { percent: number; colorToken: string }[]) {
  if (items.length === 0) return "#EFE9FE";
  let acc = 0;
  const stops = items.map((item) => {
    const start = acc;
    acc = Math.min(100, acc + item.percent);
    return `${COLOR_HEX[item.colorToken] ?? "#C4B0F3"} ${start}% ${acc}%`;
  });
  if (acc < 100) stops.push(`#EAE1FC ${acc}% 100%`);
  return `conic-gradient(${stops.join(", ")})`;
}

export default async function DashboardPage() {
  let displayName = "Jovem NUMI";
  let hideBalances = false;
  let allTransactions: TransactionRecord[] = [];
  let monthTransactions: TransactionRecord[] = [];
  let featuredGoal = null as ReturnType<typeof pickFeaturedGoal>;
  let weeklySavedCents = 0;
  let weeklyTargetCents = 5000;
  let weeklyCompleted = false;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const monthRange = getPeriodRange("este_mes");
      const today = getTodaySP();
      const sixMonthsStart = new Date(today.getFullYear(), today.getMonth() - 5, 1);
      const sixStartISO = `${sixMonthsStart.getFullYear()}-${String(
        sixMonthsStart.getMonth() + 1
      ).padStart(2, "0")}-01`;

      const [profileRes, txRes, goalsRes, contribRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("display_name, hide_balances")
          .eq("id", user.id)
          .single(),
        supabase
          .from("transactions")
          .select(
            "id, category_id, type, amount_cents, description, occurred_on, created_at, categories(id, name, color_token, icon_name)"
          )
          .eq("user_id", user.id)
          .gte("occurred_on", sixStartISO)
          .order("occurred_on", { ascending: true }),
        supabase
          .from("goals")
          .select(
            "id, title, target_amount_cents, deadline_date, visual_key, color_token, is_featured, status, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("goal_contributions")
          .select("id, goal_id, amount_cents, note, contributed_on, created_at")
          .eq("user_id", user.id),
      ]);

      if (profileRes.data?.display_name) {
        displayName = profileRes.data.display_name.split(" ")[0];
      }
      hideBalances = Boolean(profileRes.data?.hide_balances);

      allTransactions = (txRes.data ?? []).map((row) => ({
        ...row,
        categories: Array.isArray(row.categories)
          ? row.categories[0] ?? null
          : row.categories,
      })) as TransactionRecord[];

      monthTransactions = allTransactions.filter(
        (tx) =>
          tx.occurred_on >= monthRange.startDate &&
          tx.occurred_on <= monthRange.endDate
      );

      const enrichedGoals = enrichGoalsWithProgress(
        (goalsRes.data ?? []) as GoalRecord[],
        (contribRes.data ?? []) as GoalContributionRecord[]
      );
      featuredGoal = pickFeaturedGoal(enrichedGoals);

      const evolution = await loadUserEvolution(supabase, user.id);
      weeklySavedCents = evolution.weeklyChallenge.savedCents;
      weeklyTargetCents = evolution.weeklyChallenge.targetCents;
      weeklyCompleted = evolution.weeklyChallenge.completed;
    }
  }

  const monthSummary = summarizeTransactions(monthTransactions);
  const allSummary = summarizeTransactions(allTransactions);
  const breakdown = buildCategoryBreakdown(monthTransactions);
  const series = buildLast6MonthsSeries(allTransactions);
  const chart = buildChartPath(series);
  const hasMonthData = monthTransactions.length > 0;
  const mask = (cents: number, opts?: { showSign?: boolean }) =>
    hideBalances ? "R$ •••••" : formatBRL(cents, opts);

  return (
    <>
      <AppHeader
        title={`Olá, ${displayName}!`}
        subtitle="Como vamos evoluir hoje?"
      />

      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Saldo atual */}
          <Card tone="lavender" className="lg:col-span-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-deep-purple-muted">
                  Seu saldo atual
                </p>
                <p className="font-display mt-1 text-[32px] font-bold tracking-tight text-deep-purple tabular-nums whitespace-nowrap lg:text-[36px]">
                  {mask(allSummary.balanceCents)}
                </p>
                <Chip
                  tone={monthSummary.balanceCents >= 0 ? "mint" : "peach"}
                  className="mt-2.5"
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  {hasMonthData
                    ? `${mask(monthSummary.balanceCents, { showSign: true })} no mês`
                    : "Comece registrando sua primeira movimentação"}
                </Chip>
              </div>
              <Link
                href="/dinheiro"
                aria-label="Abrir Meu dinheiro"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-card text-secondary shadow-card transition-transform hover:scale-[1.03]"
              >
                <Wallet className="h-6 w-6" strokeWidth={1.9} />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-secondary/15 pt-4">
              <CardTile>
                <p className="text-[11px] font-medium text-deep-purple-muted">
                  Recebido
                </p>
                <p className="font-display mt-1 text-[14px] font-bold text-primary tabular-nums whitespace-nowrap sm:text-[15px]">
                  {mask(monthSummary.incomeCents)}
                </p>
              </CardTile>
              <CardTile>
                <p className="text-[11px] font-medium text-deep-purple-muted">
                  Gasto
                </p>
                <p className="font-display mt-1 text-[14px] font-bold text-tertiary tabular-nums whitespace-nowrap sm:text-[15px]">
                  {mask(monthSummary.expenseCents)}
                </p>
              </CardTile>
              <CardTile>
                <p className="text-[11px] font-medium text-deep-purple-muted">
                  Guardado
                </p>
                <p className="font-display mt-1 text-[14px] font-bold text-deep-purple tabular-nums whitespace-nowrap sm:text-[15px]">
                  {mask(monthSummary.balanceCents)}
                </p>
              </CardTile>
            </div>
          </Card>

          {/* Evolução financeira */}
          <Card className="flex flex-col justify-between lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[18px] font-bold text-deep-purple">
                  Evolução financeira
                </h2>
                <p className="text-[12px] text-deep-purple-muted">
                  Últimos 6 meses de saldo acumulado
                </p>
              </div>
              <Chip tone="mint">6 meses</Chip>
            </div>

            <div className="mt-5">
              <svg
                viewBox="0 0 320 110"
                className="h-[110px] w-full overflow-visible"
                role="img"
                aria-label="Gráfico de evolução financeira dos últimos 6 meses"
              >
                <defs>
                  <linearGradient id="numiArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6ECBA7" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#6ECBA7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[25, 55, 85].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="320"
                    y2={y}
                    stroke="#E4DCEB"
                    strokeWidth="1"
                  />
                ))}
                <path d={chart.area} fill="url(#numiArea)" />
                <path
                  d={chart.line}
                  fill="none"
                  stroke="#006C50"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {chart.pts.map((p, idx) => (
                  <circle
                    key={p.label}
                    cx={p.x}
                    cy={p.y}
                    r={idx === chart.pts.length - 1 ? 5 : 4}
                    fill={idx === chart.pts.length - 1 ? "#6ECBA7" : "#fff"}
                    stroke={idx === chart.pts.length - 1 ? "#2E2344" : "#006C50"}
                    strokeWidth="2.2"
                  />
                ))}
              </svg>

              <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-deep-purple-muted">
                {series.map((m) => (
                  <span
                    key={m.label}
                    className={m.isCurrent ? "font-bold text-deep-purple" : ""}
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </Card>

          {/* Meta principal */}
          <Card className="lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-bold text-deep-purple">
                Meta principal
              </h2>
              <Link
                href="/metas"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-secondary hover:underline"
              >
                Ver metas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <ProgressRing value={featuredGoal?.percent ?? 0} />
              <div className="min-w-0 flex-1">
                <p className="font-display truncate text-[16px] font-bold text-deep-purple">
                  {featuredGoal ? featuredGoal.title : "Crie sua primeira meta"}
                </p>
                <p className="mt-0.5 text-[13px] text-deep-purple-muted tabular-nums">
                  {featuredGoal
                    ? `${formatBRL(featuredGoal.savedCents)} de ${formatBRL(
                        featuredGoal.target_amount_cents
                      )}`
                    : "Defina um objetivo na aba Metas"}
                </p>
                <ProgressBar
                  value={featuredGoal?.percent ?? 0}
                  tone="mint"
                  className="mt-2.5"
                />
              </div>
            </div>
          </Card>

          {/* Desafio da semana */}
          <Card
            tone="yellow"
            className="flex items-center justify-between gap-4 lg:col-span-6"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fceaa9] text-deep-purple">
                <Trophy className="h-6 w-6" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-deep-purple-muted">
                  Desafio da semana
                </p>
                <p className="font-display truncate text-[17px] font-bold text-deep-purple">
                  Economize R$ 50,00!
                </p>
                <p className="mt-0.5 text-[12px] text-deep-purple-muted tabular-nums">
                  {weeklyCompleted
                    ? "Desafio concluído nesta semana! 🎉"
                    : `${formatBRL(weeklySavedCents)} de ${formatBRL(
                        weeklyTargetCents
                      )} guardados`}
                </p>
              </div>
            </div>

            <Link
              href="/evolucao"
              aria-label="Ver desafio da semana"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow text-deep-purple transition-transform duration-120 hover:scale-[1.04] active:scale-[0.96]"
            >
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Card>

          {/* Categorias de gastos */}
          <Card className="lg:col-span-12">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-bold text-deep-purple">
                Categorias de gastos
              </h2>
              <Link
                href="/dinheiro"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-secondary hover:underline"
              >
                Ver detalhes
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {breakdown.length === 0 ? (
              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl bg-background/70 p-4 sm:flex-row sm:items-center">
                <p className="text-[13px] text-deep-purple-muted">
                  Você ainda não registrou despesas neste mês.
                </p>
                <Link
                  href="/dinheiro"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-on-primary hover:bg-[#005a43]"
                >
                  Registrar gasto
                </Link>
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                  <div
                    className="h-full w-full rounded-full"
                    style={{ background: buildConicGradient(breakdown) }}
                  />
                  <div className="absolute flex h-[74px] w-[74px] items-center justify-center rounded-full bg-surface-card text-deep-purple">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.9} />
                  </div>
                </div>

                <div className="grid w-full flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                  {breakdown.map((cat) => (
                    <div
                      key={cat.name}
                      className="flex items-center justify-between rounded-2xl border border-outline-variant/60 bg-background/50 px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-3 w-3 rounded-full ${
                            COLOR_BG[cat.colorToken] ?? "bg-lavender"
                          }`}
                        />
                        <span className="text-[14px] font-medium text-deep-purple">
                          {cat.name}
                        </span>
                      </div>
                      <span className="font-display text-[14px] font-bold text-deep-purple tabular-nums">
                        {cat.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  );
}
