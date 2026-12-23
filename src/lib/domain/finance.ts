export type PeriodKey = "este_mes" | "7_dias" | "mes_passado";

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  type: "income" | "expense";
  color_token: string;
  icon_name: string;
}

export interface TransactionRecord {
  id: string;
  category_id: string | null;
  type: "income" | "expense";
  amount_cents: number;
  description: string;
  occurred_on: string;
  created_at: string;
  categories?: {
    id: string;
    name: string;
    color_token: string;
    icon_name: string;
  } | null;
}

export type TransactionSummaryRecord = Pick<
  TransactionRecord,
  "type" | "amount_cents" | "occurred_on"
> & {
  categories?: Pick<NonNullable<TransactionRecord["categories"]>, "name" | "color_token"> | null;
};

export interface CategoryBreakdownItem {
  name: string;
  cents: number;
  percent: number;
  colorToken: "mint" | "lavender" | "peach" | "yellow";
}

export interface MonthlyPoint {
  label: string;
  netCents: number;
  isCurrent: boolean;
}

const MONTH_SHORT_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodaySP(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return new Date(year, month - 1, day);
}

export function normalizePeriod(value?: string | string[]): PeriodKey {
  if (value === "7_dias" || value === "mes_passado") return value;
  return "este_mes";
}

export function getPeriodRange(period: PeriodKey): {
  startDate: string;
  endDate: string;
  label: string;
} {
  const today = getTodaySP();

  if (period === "7_dias") {
    const start = new Date(today);
    start.setDate(today.getDate() - 6);
    return {
      startDate: toISODate(start),
      endDate: toISODate(today),
      label: "Últimos 7 dias",
    };
  }

  if (period === "mes_passado") {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    return {
      startDate: toISODate(start),
      endDate: toISODate(end),
      label: MONTH_SHORT_PT[start.getMonth()] ?? "Mês passado",
    };
  }

  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return {
    startDate: toISODate(start),
    endDate: toISODate(end),
    label: MONTH_SHORT_PT[start.getMonth()] ?? "Este mês",
  };
}

export function summarizeTransactions(transactions: TransactionSummaryRecord[]) {
  let incomeCents = 0;
  let expenseCents = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      incomeCents += Number(tx.amount_cents);
    } else {
      expenseCents += Number(tx.amount_cents);
    }
  }

  return {
    incomeCents,
    expenseCents,
    balanceCents: incomeCents - expenseCents,
  };
}

export function buildCategoryBreakdown(
  transactions: TransactionSummaryRecord[]
): CategoryBreakdownItem[] {
  const map = new Map<
    string,
    { name: string; cents: number; colorToken: "mint" | "lavender" | "peach" | "yellow" }
  >();
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    const cents = Number(tx.amount_cents);
    totalExpense += cents;
    const name = tx.categories?.name ?? "Outros";
    const rawColor = tx.categories?.color_token;
    const colorToken: "mint" | "lavender" | "peach" | "yellow" =
      rawColor === "mint" ||
      rawColor === "lavender" ||
      rawColor === "peach" ||
      rawColor === "yellow"
        ? rawColor
        : "yellow";

    const existing = map.get(name);
    if (existing) {
      existing.cents += cents;
    } else {
      map.set(name, { name, cents, colorToken });
    }
  }

  if (totalExpense === 0) return [];

  return Array.from(map.values())
    .sort((a, b) => b.cents - a.cents)
    .slice(0, 5)
    .map((item) => ({
      ...item,
      percent: Math.round((item.cents / totalExpense) * 100),
    }));
}

export function buildLast6MonthsSeries(
  transactions: TransactionSummaryRecord[]
): MonthlyPoint[] {
  const today = getTodaySP();
  const buckets = new Map<string, number>();
  const months: { key: string; label: string; isCurrent: boolean }[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, 0);
    months.push({
      key,
      label: MONTH_SHORT_PT[d.getMonth()],
      isCurrent: i === 0,
    });
  }

  for (const tx of transactions) {
    const key = tx.occurred_on.slice(0, 7);
    if (!buckets.has(key)) continue;
    const delta =
      tx.type === "income" ? Number(tx.amount_cents) : -Number(tx.amount_cents);
    buckets.set(key, (buckets.get(key) ?? 0) + delta);
  }

  let running = 0;
  return months.map((m) => {
    running += buckets.get(m.key) ?? 0;
    return {
      label: m.label,
      netCents: running,
      isCurrent: m.isCurrent,
    };
  });
}

export function formatShortDatePT(isoDate: string): string {
  const today = toISODate(getTodaySP());
  const yestDate = getTodaySP();
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = toISODate(yestDate);

  if (isoDate === today) return "Hoje";
  if (isoDate === yesterday) return "Ontem";

  const [, m, d] = isoDate.split("-");
  const monthIdx = Number(m) - 1;
  return `${Number(d)} ${MONTH_SHORT_PT[monthIdx]?.toLowerCase() ?? m}`;
}

export function parseCurrencyToCents(raw: string): number {
  const cleaned = raw.replace(/[^\d,.-]/g, "").trim();
  if (!cleaned) return 0;

  // Handle Brazilian format (1.234,56) or simple dot format (12.50)
  const hasComma = cleaned.includes(",");
  const normalized = hasComma
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned;

  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 100);
}
