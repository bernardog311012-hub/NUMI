import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import {
  getCurrentProfile,
  getCurrentUser,
  getServerSupabase,
} from "@/lib/supabase/auth-cache";
import { isPaidPlan } from "@/lib/domain/plans";
import { PlansClient } from "@/components/features/plans/plans-client";

type Profile = Awaited<ReturnType<typeof getCurrentProfile>>;

export default async function PlansPage() {
  // Tudo abaixo é defensivo: se a migration ainda não foi aplicada no banco,
  // a página deve renderizar normalmente sem quebrar o app.
  //
  // dbReady = coluna `plan` existe em profiles (essencial para qualquer plano).
  // planIntentsReady = tabela plan_intents existe (necessária apenas para planos pagos).
  let user: { id: string; user_metadata?: Record<string, unknown> } | null = null;
  let supabase: Awaited<ReturnType<typeof getServerSupabase>> | null = null;
  let profile: Profile | null = null;
  let pendingIntent: { plan: string } | null = null;
  let dbReady = true;
  let planIntentsReady = true;

  try {
    supabase = await getServerSupabase();
    user = await getCurrentUser();

    if (!user) {
      redirect("/boas-vindas");
    }

    try {
      profile = await getCurrentProfile();
    } catch {
      profile = null;
      dbReady = false;
    }

    // Usuário que já tem um plano pago não precisa desta tela.
    // Usuários Gratuito podem acessar para fazer upgrade.
    if (isPaidPlan(profile?.plan as any)) {
      redirect("/");
    }

    // Garante que exista um perfil para o usuário autenticado.
    if (supabase && user) {
      const birthYearRaw = user.user_metadata?.birth_year;
      let birthYear = Number(birthYearRaw);
      if (!Number.isFinite(birthYear)) birthYear = new Date().getFullYear();
      birthYear = Math.min(2020, Math.max(1990, birthYear));

      const displayName =
        typeof user.user_metadata?.display_name === "string" &&
        user.user_metadata.display_name.length >= 2
          ? user.user_metadata.display_name
          : "Usuário NUMI";

      try {
        await supabase.from("profiles").insert({
          id: user.id,
          display_name: displayName,
          birth_year: birthYear,
          updated_at: new Date().toISOString(),
        });
      } catch {
        // Ignorado: o perfil pode já existir.
      }
    }

    // Intenção de contratação pendente (apenas para planos pagos).
    if (supabase && user) {
      try {
        const { data } = await supabase
          .from("plan_intents")
          .select("plan")
          .eq("user_id", user.id)
          .eq("status", "pending")
          .maybeSingle();
        pendingIntent = data ?? null;
      } catch {
        // Tabela plan_intents não existe: planos pagos ficam bloqueados,
        // mas o Gratuito continua funcionando.
        planIntentsReady = false;
      }
    }
  } catch {
    dbReady = false;
    planIntentsReady = false;
  }

  return (
    <div className="animate-page-in min-h-dvh bg-background">
      <AppHeader title="Escolha seu plano" subtitle="Defina como você quer usar a NUMI" />
      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-6 px-5 pt-5 lg:px-8 lg:pt-6 pb-12">
        <PlansClient
          pendingIntent={pendingIntent}
          dbReady={dbReady}
          planIntentsReady={planIntentsReady}
          currentPlan={profile?.plan ?? null}
        />
      </main>
    </div>
  );
}
