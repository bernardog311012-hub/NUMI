import { AppHeader } from "@/components/layout/app-header";
import { PageContentFallback } from "@/components/layout/page-content-fallback";
import { Suspense } from "react";
import { MoneyClient } from "@/components/features/money/money-client";
import {
  buildCategoryBreakdown,
  getPeriodRange,
  getTodaySP,
  normalizePeriod,
  summarizeTransactions,
  type CategoryRecord,
  type TransactionRecord,
} from "@/lib/domain/finance";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function formatTodayISO(): string {
  const t = getTodaySP();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(
    t.getDate()
  ).padStart(2, "0")}`;
}

async function MoneyPageContent({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const params = await searchParams;
  const period = normalizePeriod(params.periodo);
  const range = getPeriodRange(period);

  let categories: CategoryRecord[] = [];
  let transactions: TransactionRecord[] = [];
  let totalBalanceCents = 0;

  if (isSupabaseConfigured()) {
    const supabase = await createClient("dinheiro");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const [catRes, txRes, allTxRes] = await Promise.all([
        supabase
          .from("categories")
          .select("id, slug, name, type, color_token, icon_name")
          .order("name", { ascending: true }),
        supabase
          .from("transactions")
          .select(
            "id, category_id, type, amount_cents, description, occurred_on, created_at, categories(id, name, color_token, icon_name)"
          )
          .eq("user_id", user.id)
          .gte("occurred_on", range.startDate)
          .lte("occurred_on", range.endDate)
          .order("occurred_on", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("transactions")
          .select("type, amount_cents")
          .eq("user_id", user.id),
      ]);

      categories = (catRes.data ?? []) as CategoryRecord[];
      transactions = (txRes.data ?? []).map((row) => ({
        ...row,
        categories: Array.isArray(row.categories)
          ? row.categories[0] ?? null
          : row.categories,
      })) as TransactionRecord[];

      for (const row of allTxRes.data ?? []) {
        totalBalanceCents +=
          row.type === "income"
            ? Number(row.amount_cents)
            : -Number(row.amount_cents);
      }
    }
  }

  const summary = summarizeTransactions(transactions);
  const breakdown = buildCategoryBreakdown(transactions);

  return (
    <>
      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        <MoneyClient
          period={period}
          periodLabel={range.label}
          incomeCents={summary.incomeCents}
          expenseCents={summary.expenseCents}
          balanceCents={summary.balanceCents}
          totalBalanceCents={totalBalanceCents}
          breakdown={breakdown}
          transactions={transactions}
          categories={categories}
          todayISO={formatTodayISO()}
        />
      </main>
    </>
  );
}

export default function DinheiroPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  return (
    <>
      <AppHeader title="Meu dinheiro" subtitle="Organize entradas e gastos" />
      <Suspense fallback={<PageContentFallback />}>
        <MoneyPageContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
