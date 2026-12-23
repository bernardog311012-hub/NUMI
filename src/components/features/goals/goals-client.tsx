"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { PiggyBank, Plus, Star, Trash2 } from "lucide-react";
import { deleteGoalAction, setFeaturedGoalAction } from "@/actions/goals";
import { formatShortDatePT } from "@/lib/domain/finance";
import {
  pickFeaturedGoal,
  type GoalContributionRecord,
  type GoalWithProgress,
} from "@/lib/domain/goals";
import { formatBRL } from "@/lib/utils";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ProgressBar } from "@/components/ui/progress";
import { getGoalChipTone, getGoalToneBadge, GoalIcon } from "./goal-visual";

const GoalModal = dynamic(() =>
  import("./goal-modal").then((module) => module.GoalModal)
);
const ContributionModal = dynamic(() =>
  import("./contribution-modal").then((module) => module.ContributionModal)
);

interface GoalsClientProps {
  goals: GoalWithProgress[];
  contributions: GoalContributionRecord[];
  totalSavedCents: number;
  todayISO: string;
}

export function GoalsClient({
  goals,
  contributions,
  totalSavedCents,
  todayISO,
}: GoalsClientProps) {
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [activeGoalForContrib, setActiveGoalForContrib] =
    useState<GoalWithProgress | null>(null);
  const [isPending, startTransition] = useTransition();

  const featured = pickFeaturedGoal(goals);
  const secondary = featured ? goals.filter((g) => g.id !== featured.id) : [];

  const handleFeature = (goalId: string) => {
    startTransition(async () => {
      await setFeaturedGoalAction(goalId);
    });
  };

  const handleDelete = (goalId: string) => {
    startTransition(async () => {
      await deleteGoalAction(goalId);
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-deep-purple-muted">
            Total guardado em metas
          </p>
          <p className="font-display mt-0.5 text-[28px] font-bold tracking-tight text-deep-purple tabular-nums whitespace-nowrap lg:text-[32px]">
            {formatBRL(totalSavedCents)}
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setGoalModalOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Nova meta
        </Button>
      </div>

      {!featured ? (
        <Card className="flex flex-col items-center py-12 text-center">
          <NumiMascot badge size="lg" mood="happy" />
          <h2 className="font-display mt-4 text-[19px] font-bold text-deep-purple">
            Crie sua primeira meta
          </h2>
          <p className="mt-1 max-w-sm text-[13px] text-deep-purple-muted">
            Defina um objetivo — como um notebook, celular, curso ou viagem — e
            acompanhe cada pequena reserva no seu ritmo.
          </p>
          <Button
            variant="primary"
            size="lg"
            className="mt-5"
            onClick={() => setGoalModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Criar primeira meta
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Featured goal */}
          <Card className="overflow-hidden p-0 lg:col-span-6">
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-mint-soft via-lavender-soft to-cream">
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-3xl shadow-card ring-1 ring-white/70 ${getGoalToneBadge(
                  featured.color_token
                )}`}
              >
                <GoalIcon name={featured.visual_key} className="h-10 w-10" />
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-[19px] font-bold text-deep-purple">
                    {featured.title}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-deep-purple-muted tabular-nums">
                    {featured.remainingCents > 0
                      ? `Faltam ${formatBRL(featured.remainingCents)} • ${featured.forecastLabel}`
                      : featured.forecastLabel}
                  </p>
                </div>
                <Chip tone={getGoalChipTone(featured.color_token)}>
                  {featured.percent}%
                </Chip>
              </div>

              <div className="mt-4 flex items-center justify-between text-[13px] tabular-nums">
                <span className="font-bold text-deep-purple">
                  {formatBRL(featured.savedCents)}
                </span>
                <span className="text-deep-purple-muted">
                  de {formatBRL(featured.target_amount_cents)}
                </span>
              </div>
              <ProgressBar
                value={featured.percent}
                tone={getGoalChipTone(featured.color_token)}
                className="mt-2"
              />

              <div className="mt-4 flex items-center gap-2">
                <Button
                  variant="soft-lavender"
                  size="lg"
                  className="flex-1"
                  onClick={() => setActiveGoalForContrib(featured)}
                >
                  <PiggyBank className="h-[18px] w-[18px]" />
                  Adicionar contribuição
                </Button>
                <button
                  type="button"
                  onClick={() => handleDelete(featured.id)}
                  disabled={isPending}
                  aria-label={`Excluir ${featured.title}`}
                  className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-low text-deep-purple-muted transition-colors hover:bg-peach-soft hover:text-tertiary disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>

          {/* Secondary goals */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {secondary.length === 0 ? (
              <Card className="flex h-full flex-col items-center justify-center py-8 text-center">
                <p className="text-[14px] font-semibold text-deep-purple">
                  Quer planejar mais um objetivo?
                </p>
                <p className="mt-1 text-[12px] text-deep-purple-muted">
                  Suas metas extras aparecerão aqui lado a lado.
                </p>
                <Button
                  variant="soft-mint"
                  size="sm"
                  className="mt-4"
                  onClick={() => setGoalModalOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Adicionar outra meta
                </Button>
              </Card>
            ) : (
              secondary.map((goal) => (
                <Card key={goal.id} className="p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${getGoalToneBadge(
                        goal.color_token
                      )}`}
                    >
                      <GoalIcon name={goal.visual_key} className="h-7 w-7" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display truncate text-[16px] font-bold text-deep-purple">
                          {goal.title}
                        </h3>
                        <Chip tone={getGoalChipTone(goal.color_token)}>
                          {goal.percent}%
                        </Chip>
                      </div>
                      <p className="mt-1 text-[13px] text-deep-purple-muted tabular-nums">
                        {formatBRL(goal.savedCents)} de{" "}
                        {formatBRL(goal.target_amount_cents)}
                      </p>
                      <ProgressBar
                        value={goal.percent}
                        tone={getGoalChipTone(goal.color_token)}
                        size="sm"
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-outline-variant/50 pt-3">
                    <Button
                      variant="soft-lavender"
                      size="sm"
                      onClick={() => setActiveGoalForContrib(goal)}
                    >
                      <PiggyBank className="h-3.5 w-3.5" />
                      Contribuir
                    </Button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleFeature(goal.id)}
                        disabled={isPending}
                        aria-label={`Tornar ${goal.title} meta principal`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-deep-purple-muted hover:bg-yellow-soft hover:text-[#8A5A00]"
                      >
                        <Star className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(goal.id)}
                        disabled={isPending}
                        aria-label={`Excluir ${goal.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-deep-purple-muted hover:bg-peach-soft hover:text-tertiary"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {contributions.length > 0 && (
        <section aria-label="Últimas contribuições">
          <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">
            Últimas contribuições
          </h2>
          <div className="space-y-3">
            {contributions.slice(0, 6).map((c) => (
              <Card
                key={c.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-deep-purple">
                    {c.goals?.title ?? "Meta"}
                  </p>
                  <p className="truncate text-[12px] text-deep-purple-muted">
                    {[c.note, formatShortDatePT(c.contributed_on)]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
                <p className="font-display shrink-0 text-[15px] font-bold text-primary tabular-nums whitespace-nowrap">
                  +{formatBRL(Number(c.amount_cents))}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {goalModalOpen && <GoalModal
        open
        onClose={() => setGoalModalOpen(false)}
        hasExistingGoals={goals.length > 0}
      />}

      {activeGoalForContrib && <ContributionModal
        key={activeGoalForContrib.id}
        goal={activeGoalForContrib}
        defaultDate={todayISO}
        onClose={() => setActiveGoalForContrib(null)}
      />}
    </>
  );
}
