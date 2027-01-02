import Link from "next/link";
import { ArrowLeft, Crown, Flame, GraduationCap, LogOut, Trophy, User } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { ProfileClient } from "@/components/features/profile/profile-client";
import { SubscriptionManager } from "@/components/features/plans/subscription-manager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { loadUserEvolution } from "@/lib/services/evolution";
import { PLANS, isPaidPlan } from "@/lib/domain/plans";
import { getCurrentProfileFull, getCurrentUser, getServerSupabase } from "@/lib/supabase/auth-cache";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const [supabase, user] = await Promise.all([
    getServerSupabase(),
    getCurrentUser(),
  ]);

  // Perfil, evolução e assinatura são independentes: buscar em paralelo.
  const profilePromise = getCurrentProfileFull();
  const evolutionPromise =
    supabase && user ? loadUserEvolution(supabase, user.id, undefined, undefined) : Promise.resolve(null);
  const subscriptionPromise = supabase && user
    ? supabase
        .from("subscriptions")
        .select("stripe_subscription_id, status, current_period_end, cancel_at_period_end")
        .eq("user_id", user.id)
        .maybeSingle()
    : Promise.resolve({ data: null, error: null });
  const [profile, evolution, subscriptionResult] = await Promise.all([
    profilePromise,
    evolutionPromise,
    subscriptionPromise,
  ]);

  const plan = profile?.plan ?? "free";
  const planConfig = PLANS[plan as keyof typeof PLANS] ?? PLANS.free;

  const displayName = profile?.display_name ?? "Jovem NUMI";
  const email = user?.email ?? "";
  const ageText = profile?.birth_year ? `${new Date().getFullYear() - profile.birth_year} anos` : "";
  const memberYear = profile?.created_at ? new Date(profile.created_at).getFullYear() : new Date().getFullYear();

  const stats = [
    { label: "Medalhas", value: String(evolution?.unlockedBadgesCount ?? 0), icon: Trophy, tone: "yellow" as const },
    { label: "Dias seguidos", value: String(evolution?.streakDays ?? 0), icon: Flame, tone: "mint" as const },
    { label: "Trilhas", value: String(evolution?.completedModulesCount ?? 0), icon: GraduationCap, tone: "lavender" as const },
  ];

  const subscription = subscriptionResult.data ?? null;

  return (
    <div className="animate-page-in min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              prefetch={true}
              aria-label="Voltar para o início"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-card text-deep-purple shadow-card transition-transform hover:bg-surface-low active:scale-[0.96]"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="font-display text-[20px] font-bold text-deep-purple">Perfil</h1>
          </div>
          <Chip tone={planConfig.color}>
            {isPaidPlan(plan as any) ? "Assinante" : "Gratuito"} • Nível {evolution?.levelInfo.level ?? 1}
          </Chip>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl space-y-6 px-5 py-5 pb-12">
        <Card className="animate-card-in stagger-1 flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-secondary ring-4 ring-lavender/40">
            <User className="h-9 w-9" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display truncate text-[20px] font-bold text-deep-purple">{displayName}</h2>
            <p className="truncate text-[13px] text-deep-purple-muted">{[ageText, email].filter(Boolean).join(" • ")}</p>
            <p className="mt-1 text-[12px] font-semibold text-secondary">Membro NUMI desde {memberYear}</p>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Chip tone={planConfig.color}>
              {planConfig.name}
            </Chip>
            {isPaidPlan(plan as any) ? (
              <Link href="/planos"><Button variant="secondary" size="sm">Gerenciar assinatura</Button></Link>
            ) : (
              <Link href="/planos"><Button variant="primary" size="sm">Escolher um plano</Button></Link>
            )}
          </div>
        </Card>

        {isPaidPlan(plan as any) && subscription && (
          <SubscriptionManager
            currentPlan={plan}
            stripeSubscriptionId={subscription.stripe_subscription_id ?? null}
            subscriptionStatus={subscription.status ?? null}
            currentPeriodEnd={subscription.current_period_end ?? null}
            cancelAtPeriodEnd={subscription.cancel_at_period_end ?? false}
          />
        )}

        <section aria-label="Conquistas pessoais" className="animate-card-in stagger-2">
          <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">Conquistas pessoais</h2>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} tone={stat.tone} className="p-4 text-center">
                  <Icon className="mx-auto h-5 w-5 text-deep-purple" />
                  <p className="font-display mt-2 text-[20px] font-bold text-deep-purple tabular-nums">{stat.value}</p>
                  <p className="text-[12px] font-medium text-deep-purple-muted">{stat.label}</p>
                </Card>
              );
            })}
          </div>
        </section>

        <ProfileClient
          initialDisplayName={displayName}
          initialHabitReminders={Boolean(profile?.pref_habit_reminders ?? true)}
          initialGoalAlerts={Boolean(profile?.pref_goal_alerts ?? true)}
          initialHideBalances={Boolean(profile?.hide_balances ?? false)}
          isMinor={Boolean(profile?.is_minor ?? true)}
          consentStatus={profile?.parental_consent_status ?? "pending"}
        />

        <form action={signOutAction}>
          <Button variant="soft-peach" size="lg" type="submit" className="w-full">
            <LogOut className="h-4 w-4" />
            Sair da conta
          </Button>
        </form>
        <p className="pt-1 text-center text-[12px] font-medium text-deep-purple-muted">NUMI • Aprenda. Organize. Evolua.</p>
      </main>
    </div>
  );
}
