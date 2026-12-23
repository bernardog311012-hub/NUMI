import Link from "next/link";
import {
  ArrowLeft,
  Flame,
  GraduationCap,
  LogOut,
  Trophy,
  User,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { ProfileClient } from "@/components/features/profile/profile-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { loadUserEvolution } from "@/lib/services/evolution";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  let displayName = "Jovem NUMI";
  let email = "";
  let ageText = "";
  let memberYear = new Date().getFullYear();
  let levelNumber = 1;
  let badgesCount = 0;
  let streakDays = 0;
  let completedModules = 0;
  let prefHabitReminders = true;
  let prefGoalAlerts = true;
  let hideBalances = false;
  let isMinor = true;
  let consentStatus = "pending";

  if (isSupabaseConfigured()) {
    const supabase = await createClient("perfil");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      email = user.email ?? "";
      const [{ data: profile }, evolution] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "display_name, birth_year, is_minor, parental_consent_status, pref_habit_reminders, pref_goal_alerts, hide_balances, created_at"
          )
          .eq("id", user.id)
          .single(),
        loadUserEvolution(supabase, user.id),
      ]);

      if (profile) {
        displayName = profile.display_name;
        const age = new Date().getFullYear() - profile.birth_year;
        ageText = `${age} anos`;
        memberYear = new Date(profile.created_at).getFullYear();
        prefHabitReminders = Boolean(profile.pref_habit_reminders);
        prefGoalAlerts = Boolean(profile.pref_goal_alerts);
        hideBalances = Boolean(profile.hide_balances);
        isMinor = Boolean(profile.is_minor);
        consentStatus = profile.parental_consent_status;
      }

      levelNumber = evolution.levelInfo.level;
      badgesCount = evolution.unlockedBadgesCount;
      streakDays = evolution.streakDays;
      completedModules = evolution.completedModulesCount;
    }
  }

  const stats = [
    { label: "Medalhas", value: String(badgesCount), icon: Trophy, tone: "yellow" as const },
    { label: "Dias seguidos", value: String(streakDays), icon: Flame, tone: "mint" as const },
    { label: "Trilhas", value: String(completedModules), icon: GraduationCap, tone: "lavender" as const },
  ];

  return (
    <div className="animate-page-in min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Voltar para o início"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-card text-deep-purple shadow-card transition-transform hover:bg-surface-low active:scale-[0.96]"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="font-display text-[20px] font-bold text-deep-purple">
              Perfil
            </h1>
          </div>
          <Chip tone="mint">Nível {levelNumber}</Chip>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl space-y-6 px-5 py-5 pb-12">
        <Card className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-secondary ring-4 ring-lavender/40">
            <User className="h-9 w-9" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display truncate text-[20px] font-bold text-deep-purple">
              {displayName}
            </h2>
            <p className="truncate text-[13px] text-deep-purple-muted">
              {[ageText, email].filter(Boolean).join(" • ")}
            </p>
            <p className="mt-1 text-[12px] font-semibold text-secondary">
              Membro NUMI desde {memberYear}
            </p>
          </div>
        </Card>

        <section aria-label="Conquistas pessoais">
          <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">
            Conquistas pessoais
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} tone={stat.tone} className="p-4 text-center">
                  <Icon className="mx-auto h-5 w-5 text-deep-purple" />
                  <p className="font-display mt-2 text-[20px] font-bold text-deep-purple tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-[12px] font-medium text-deep-purple-muted">
                    {stat.label}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        <ProfileClient
          initialDisplayName={displayName}
          initialHabitReminders={prefHabitReminders}
          initialGoalAlerts={prefGoalAlerts}
          initialHideBalances={hideBalances}
          isMinor={isMinor}
          consentStatus={consentStatus}
        />

        <form action={signOutAction}>
          <Button variant="soft-peach" size="lg" type="submit" className="w-full">
            <LogOut className="h-4 w-4" />
            Sair da conta
          </Button>
        </form>

        <p className="pt-1 text-center text-[12px] font-medium text-deep-purple-muted">
          NUMI • Aprenda. Organize. Evolua.
        </p>
      </main>
    </div>
  );
}
