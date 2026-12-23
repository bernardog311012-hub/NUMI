import { getTodaySP } from "./finance";

export interface EvolutionInput {
  transactions: {
    type: "income" | "expense";
    amount_cents: number;
    occurred_on: string;
  }[];
  goalsCount: number;
  contributions: {
    amount_cents: number;
    contributed_on: string;
  }[];
  completedLessons: {
    completed_at: string;
    moduleSlug: string;
    xpReward: number;
  }[];
  badgeCatalog: {
    id: string;
    slug: string;
    title: string;
    description: string;
    color_token: string;
    icon_name: string;
    rule_key: string;
  }[];
}

export interface LevelInfo {
  level: number;
  name: string;
  nextLevelName: string;
  xpToNext: number;
  progressPercent: number;
}

export interface MonthlyXpPoint {
  month: string;
  points: number;
  heightPercent: number;
  isCurrent: boolean;
}

export interface BadgeStatus {
  id: string;
  slug: string;
  title: string;
  description: string;
  color_token: string;
  icon_name: string;
  unlocked: boolean;
}

export interface WeeklyChallengeSummary {
  title: string;
  savedCents: number;
  targetCents: number;
  percent: number;
  completed: boolean;
}

const LEVELS = [
  { level: 1, name: "Iniciante", minXp: 0 },
  { level: 2, name: "Explorador", minXp: 250 },
  { level: 3, name: "Organizador", minXp: 600 },
  { level: 4, name: "Estrategista", minXp: 1000 },
  { level: 5, name: "Mentor", minXp: 1500 },
];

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

export function getWeeklyChallengeSummary(
  contributions: { amount_cents: number; contributed_on: string }[]
): WeeklyChallengeSummary {
  const weekStart = new Date(getTodaySP());
  weekStart.setDate(weekStart.getDate() - 6);
  const weekStartISO = toISODate(weekStart);
  const savedCents = contributions.reduce(
    (sum, contribution) =>
      contribution.contributed_on >= weekStartISO
        ? sum + Number(contribution.amount_cents)
        : sum,
    0
  );
  const targetCents = 5000;
  return {
    title: "Economize R$ 50,00!",
    savedCents,
    targetCents,
    percent: Math.min(100, Math.round((savedCents / targetCents) * 100)),
    completed: savedCents >= targetCents,
  };
}

export function computeLevel(totalXp: number): LevelInfo {
  let currentIdx = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalXp >= LEVELS[i].minXp) currentIdx = i;
  }

  const current = LEVELS[currentIdx];
  const next = LEVELS[currentIdx + 1];

  if (!next) {
    return {
      level: current.level,
      name: current.name,
      nextLevelName: "Nível máximo",
      xpToNext: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gained = totalXp - current.minXp;
  return {
    level: current.level,
    name: current.name,
    nextLevelName: next.name,
    xpToNext: Math.max(0, next.minXp - totalXp),
    progressPercent: Math.min(100, Math.round((gained / span) * 100)),
  };
}

export function computeStreakDays(activeDatesISO: Set<string>): number {
  if (activeDatesISO.size === 0) return 0;

  const today = getTodaySP();
  const cursor = new Date(today);
  const todayISO = toISODate(cursor);

  // If no activity today yet, allow checking yesterday so streak doesn't break mid-day
  if (!activeDatesISO.has(todayISO)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDatesISO.has(toISODate(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDatesISO.has(toISODate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeEvolution(input: EvolutionInput) {
  const activeDates = new Set<string>();
  const monthlyPoints = new Map<string, number>();

  const today = getTodaySP();
  const monthKeys: { key: string; label: string; isCurrent: boolean }[] = [];
  for (let i = 4; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyPoints.set(key, 0);
    monthKeys.push({
      key,
      label: MONTH_SHORT_PT[d.getMonth()],
      isCurrent: i === 0,
    });
  }

  const addMonthXp = (isoDate: string, pts: number) => {
    const key = isoDate.slice(0, 7);
    if (monthlyPoints.has(key)) {
      monthlyPoints.set(key, (monthlyPoints.get(key) ?? 0) + pts);
    }
  };

  let totalXp = 0;
  let monthIncome = 0;
  let monthExpense = 0;
  const currentMonthKey = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}`;

  for (const tx of input.transactions) {
    totalXp += 15;
    activeDates.add(tx.occurred_on);
    addMonthXp(tx.occurred_on, 15);
    if (tx.occurred_on.startsWith(currentMonthKey)) {
      if (tx.type === "income") monthIncome += Number(tx.amount_cents);
      else monthExpense += Number(tx.amount_cents);
    }
  }

  totalXp += input.goalsCount * 25;

  for (const c of input.contributions) {
    totalXp += 20;
    activeDates.add(c.contributed_on);
    addMonthXp(c.contributed_on, 20);
  }

  const completedSlugs = new Set<string>();
  for (const l of input.completedLessons) {
    totalXp += l.xpReward;
    const isoDate = l.completed_at.slice(0, 10);
    activeDates.add(isoDate);
    addMonthXp(isoDate, l.xpReward);
    completedSlugs.add(l.moduleSlug);
  }

  const streakDays = computeStreakDays(activeDates);
  const levelInfo = computeLevel(totalXp);

  const maxPts = Math.max(50, ...Array.from(monthlyPoints.values()));
  const monthlySeries: MonthlyXpPoint[] = monthKeys.map((m) => {
    const pts = monthlyPoints.get(m.key) ?? 0;
    return {
      month: m.label,
      points: pts,
      heightPercent: pts === 0 ? 12 : Math.max(20, Math.round((pts / maxPts) * 100)),
      isCurrent: m.isCurrent,
    };
  });

  const savedThisMonth = monthIncome - monthExpense;
  const saveRate = monthIncome > 0 ? savedThisMonth / monthIncome : 0;

  const ruleMap: Record<string, boolean> = {
    goal_created_1: input.goalsCount >= 1,
    streak_10: streakDays >= 10,
    save_rate_30: saveRate >= 0.3 && monthIncome > 0,
    positive_month: savedThisMonth > 0,
    modules_3: completedSlugs.size >= 3,
    module_6: completedSlugs.has("renda-fixa"),
  };

  const badges: BadgeStatus[] = input.badgeCatalog.map((b) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    description: b.description,
    color_token: b.color_token,
    icon_name: b.icon_name,
    unlocked: Boolean(ruleMap[b.rule_key]),
  }));

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  const weeklyChallenge = getWeeklyChallengeSummary(input.contributions);

  const completedChallenges: { title: string; meta: string }[] = [];
  if (weeklyChallenge.completed) {
    completedChallenges.push({
      title: "Economize R$ 50,00 na semana",
      meta: "+120 pts • Meta semanal atingida",
    });
  }
  if (streakDays >= 7) {
    completedChallenges.push({
      title: "Registrar hábitos por 7 dias",
      meta: "+80 pts • Sequência ativa",
    });
  }
  if (completedSlugs.size >= 1) {
    completedChallenges.push({
      title: "Primeira trilha concluída",
      meta: `${completedSlugs.size} módulo(s) concluído(s)`,
    });
  }

  return {
    totalXp,
    levelInfo,
    streakDays,
    monthlySeries,
    badges,
    unlockedBadgesCount,
    completedModulesCount: completedSlugs.size,
    weeklyChallenge,
    completedChallenges,
  };
}
