import {
  Award,
  BadgeCheck,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lock,
  PiggyBank,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { PageContentFallback } from "@/components/layout/page-content-fallback";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ProgressBar } from "@/components/ui/progress";
import { loadUserEvolution } from "@/lib/services/evolution";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const BADGE_ICON_MAP: Record<string, LucideIcon> = {
  award: Award,
  "badge-check": BadgeCheck,
  "piggy-bank": PiggyBank,
  trophy: Trophy,
  "graduation-cap": GraduationCap,
  lock: Lock,
};

function getBadgeTone(
  token: string
): "mint" | "lavender" | "peach" | "yellow" | "default" {
  if (
    token === "mint" ||
    token === "lavender" ||
    token === "peach" ||
    token === "yellow"
  ) {
    return token;
  }
  return "yellow";
}

async function PageContent() {
  let evolution: Awaited<ReturnType<typeof loadUserEvolution>> | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createClient("evolucao");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      evolution = await loadUserEvolution(supabase, user.id);
    }
  }

  const totalXp = evolution?.totalXp ?? 0;
  const levelInfo = evolution?.levelInfo ?? {
    level: 1,
    name: "Iniciante",
    nextLevelName: "Explorador",
    xpToNext: 250,
    progressPercent: 0,
  };
  const streakDays = evolution?.streakDays ?? 0;
  const monthlySeries = evolution?.monthlySeries ?? [];
  const badges = evolution?.badges ?? [];
  const unlockedCount = evolution?.unlockedBadgesCount ?? 0;
  const completedChallenges = evolution?.completedChallenges ?? [];

  return (
    <>
      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-deep-purple-muted">
                  Pontuação de evolução
                </p>
                <p className="font-display mt-1 text-[34px] font-bold tracking-tight text-deep-purple tabular-nums">
                  {totalXp.toLocaleString("pt-BR")}{" "}
                  <span className="text-[16px] font-semibold text-secondary">
                    pts
                  </span>
                </p>
                <p className="mt-1 text-[13px] font-medium text-deep-purple-muted">
                  Nível {levelInfo.level} • {levelInfo.name}
                </p>
              </div>

              <div className="flex flex-col items-center rounded-2xl bg-surface-card px-4 py-3 text-center shadow-card">
                <Flame className="h-5 w-5 text-tertiary" />
                <span className="font-display mt-1 text-[15px] font-bold text-deep-purple tabular-nums">
                  {streakDays} {streakDays === 1 ? "dia" : "dias"}
                </span>
                <span className="text-[11px] font-medium text-deep-purple-muted">
                  Sequência
                </span>
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <span className="font-medium text-deep-purple-muted">
                  Próximo nível: {levelInfo.nextLevelName}
                </span>
                <span className="font-bold text-deep-purple tabular-nums">
                  {levelInfo.xpToNext > 0
                    ? `${levelInfo.xpToNext} pts restantes`
                    : "Conquistado!"}
                </span>
              </div>
              <ProgressBar
                value={levelInfo.progressPercent}
                tone="secondary"
                size="sm"
              />
            </div>
          </Card>

          <Card className="lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[18px] font-bold text-deep-purple">
                  Evolução mensal
                </h2>
                <p className="text-[12px] text-deep-purple-muted">
                  Pontos conquistados por mês
                </p>
              </div>
              <Chip tone="mint">5 meses</Chip>
            </div>

            <div className="mt-6 flex h-[120px] items-end justify-between gap-3 px-2">
              {monthlySeries.map((item, idx) => (
                <div
                  key={item.month}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-[94px] w-full items-end justify-center">
                    <div
                      title={`${item.points} pts`}
                      className={`w-full max-w-[44px] rounded-xl transition-all ${
                        item.isCurrent
                          ? "bg-mint"
                          : idx >= 2
                          ? "bg-lavender"
                          : "bg-lavender-soft"
                      }`}
                      style={{ height: `${item.heightPercent}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] ${
                      item.isCurrent
                        ? "font-bold text-deep-purple"
                        : "font-medium text-deep-purple-muted"
                    }`}
                  >
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <section aria-label="Medalhas">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-[18px] font-bold text-deep-purple">
              Medalhas
            </h2>
            <span className="text-[13px] font-semibold text-deep-purple-muted tabular-nums">
              {unlockedCount} de {badges.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {badges.map((badge) => {
              const Icon = badge.unlocked
                ? BADGE_ICON_MAP[badge.icon_name] ?? Award
                : Lock;
              return (
                <Card
                  key={badge.id}
                  tone={badge.unlocked ? getBadgeTone(badge.color_token) : "default"}
                  className={
                    badge.unlocked ? "p-4" : "bg-surface-low p-4 opacity-85"
                  }
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-card/80 text-deep-purple">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </div>
                  <h3 className="font-display mt-3 text-[15px] font-bold text-deep-purple">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-deep-purple-muted">
                    {badge.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-label="Desafios concluídos">
          <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">
            Desafios concluídos
          </h2>
          {completedChallenges.length === 0 ? (
            <Card className="p-5 text-[13px] text-deep-purple-muted">
              Continue registrando suas movimentações, guardando em metas e
              concluindo trilhas para desbloquear desafios aqui!
            </Card>
          ) : (
            <div className="space-y-3">
              {completedChallenges.map((item) => (
                <Card key={item.title} className="flex items-center gap-3 p-4">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[15px] font-semibold text-deep-purple">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-deep-purple-muted">
                      {item.meta}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function EvolucaoPage() {
  return (
    <>
      <AppHeader title="Evolução" subtitle="Seus hábitos e conquistas" />
      <Suspense fallback={<PageContentFallback />}>
        <PageContent />
      </Suspense>
    </>
  );
}
