"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const planIntentSchema = z.object({
  plan: z.enum(["plus", "family"]),
});

export interface PlanActionState { error?: string; ok?: boolean; plan?: string; }

const initialState: PlanActionState = {};

export { initialState };

/**
 * Escolhe o plano Gratuito. Registrado diretamente no perfil do usuário
 * autenticado (fonte de verdade: banco, nunca o frontend).
 */
export async function selectFreePlanAction(
  _prevState: PlanActionState,
  _formData: FormData,
): Promise<PlanActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };

  const birthYearRaw = user.user_metadata?.birth_year;
  let birthYear = Number(birthYearRaw);
  if (!Number.isFinite(birthYear)) birthYear = new Date().getFullYear();
  birthYear = Math.min(2020, Math.max(1990, birthYear));

  const displayName =
    typeof user.user_metadata?.display_name === "string" &&
    user.user_metadata.display_name.length >= 2
      ? user.user_metadata.display_name
      : "Usuário NUMI";

  // Upsert: cria o perfil se não existir, atualiza se já existir.
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    plan: "free",
    display_name: displayName,
    birth_year: birthYear,
    updated_at: new Date().toISOString(),
  });

  if (error) return { error: "Não foi possível salvar o plano. Tente novamente." };

  redirect("/");
}

/**
 * Registra uma intenção de contratação de plano pago (Plus ou Family).
 * NÃO ativa o plano: a ativação depende de confirmação real de pagamento
 * futura (NUMI Pay). Nunca confia em dados do frontend para definir o plano.
 */
export async function createPlanIntentAction(
  _prevState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const parsed = planIntentSchema.safeParse({ plan: formData.get("plan") });
  if (!parsed.success) return { error: "Plano inválido." };
  const { plan } = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };

  const { error } = await supabase
    .from("plan_intents")
    .insert({ user_id: user.id, plan, status: "pending" });

  if (error) return { error: "Não foi possível registrar a intenção de contratação. Tente novamente." };

  return { ok: true, plan };
}
