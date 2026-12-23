export interface GoalRecord {
  id: string;
  title: string;
  target_amount_cents: number;
  deadline_date: string | null;
  visual_key: string;
  color_token: string;
  is_featured: boolean;
  status: "active" | "completed" | "archived";
  created_at: string;
}

export interface GoalContributionRecord {
  id: string;
  goal_id: string;
  amount_cents: number;
  note: string | null;
  contributed_on: string;
  created_at: string;
  goals?: {
    id: string;
    title: string;
  } | null;
}

export interface GoalWithProgress extends GoalRecord {
  savedCents: number;
  remainingCents: number;
  percent: number;
  forecastLabel: string;
}

export const GOAL_VISUAL_OPTIONS = [
  { key: "laptop", label: "Notebook" },
  { key: "smartphone", label: "Celular" },
  { key: "plane", label: "Viagem" },
  { key: "graduation-cap", label: "Estudos" },
  { key: "headphones", label: "Fone" },
  { key: "bike", label: "Bike" },
  { key: "piggy-bank", label: "Reserva" },
  { key: "target", label: "Objetivo" },
] as const;

export const GOAL_COLOR_OPTIONS = [
  { key: "mint", label: "Menta", swatch: "bg-mint" },
  { key: "lavender", label: "Lilás", swatch: "bg-lavender" },
  { key: "peach", label: "Pêssego", swatch: "bg-peach" },
  { key: "yellow", label: "Amarelo", swatch: "bg-yellow" },
] as const;

export function enrichGoalsWithProgress(
  goals: GoalRecord[],
  contributions: Pick<GoalContributionRecord, "goal_id" | "amount_cents">[]
): GoalWithProgress[] {
  const savedByGoal = new Map<string, number>();

  for (const c of contributions) {
    const prev = savedByGoal.get(c.goal_id) ?? 0;
    savedByGoal.set(c.goal_id, prev + Number(c.amount_cents));
  }

  return goals.map((goal) => {
    const target = Math.max(1, Number(goal.target_amount_cents));
    const savedCents = savedByGoal.get(goal.id) ?? 0;
    const remainingCents = Math.max(0, target - savedCents);
    const percent = Math.min(100, Math.round((savedCents / target) * 100));

    let forecastLabel = "Sem prazo definido";
    if (remainingCents === 0) {
      forecastLabel = "Meta concluída!";
    } else if (goal.deadline_date) {
      const [y, m] = goal.deadline_date.split("-");
      forecastLabel = `Prazo: ${m}/${y}`;
    }

    return {
      ...goal,
      savedCents,
      remainingCents,
      percent,
      forecastLabel,
    };
  });
}

export function pickFeaturedGoal(
  goals: GoalWithProgress[]
): GoalWithProgress | null {
  if (goals.length === 0) return null;
  return goals.find((g) => g.is_featured) ?? goals[0];
}
