"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/auth-cache";
import { addContributionSchema, createGoalSchema } from "@/lib/validation/goals";

export interface GoalActionState { error?: string; success?: boolean; }

const FREE_GOAL_LIMIT = 3;

export async function createGoalAction(_prevState: GoalActionState, formData: FormData): Promise<GoalActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const parsed = createGoalSchema.safeParse({
    title: formData.get("title"),
    targetAmountCents: formData.get("targetAmount"),
    deadlineDate: formData.get("deadlineDate") ?? "",
    visualKey: formData.get("visualKey") ?? "target",
    colorToken: formData.get("colorToken") ?? "mint",
    isFeatured: formData.get("isFeatured") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifique os campos." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Faça login para criar metas." };

  // Backend enforcement: Gratuito limitado a 3 metas (planos pagos são ilimitados).
  const profile = await getCurrentProfile();
  if (profile?.plan === "free") {
    const { count } = await supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("status", ["active", "completed"]);
    if ((count ?? 0) >= FREE_GOAL_LIMIT) {
      return { error: "Plano Gratuito permite até 3 metas. Faça upgrade para criar metas ilimitadas." };
    }
  }

  if (parsed.data.isFeatured) {
    await supabase.from("goals").update({ is_featured: false }).eq("user_id", user.id);
  }
  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    title: parsed.data.title,
    target_amount_cents: parsed.data.targetAmountCents,
    deadline_date: parsed.data.deadlineDate,
    visual_key: parsed.data.visualKey,
    color_token: parsed.data.colorToken,
    is_featured: parsed.data.isFeatured,
  });
  if (error) return { error: "Não foi possível criar a meta agora. Tente novamente." };
  revalidatePath("/");
  revalidatePath("/metas");
  return { success: true };
}

export async function addGoalContributionAction(_prevState: GoalActionState, formData: FormData): Promise<GoalActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const parsed = addContributionSchema.safeParse({
    goalId: formData.get("goalId"),
    amountCents: formData.get("amount"),
    note: formData.get("note") ?? "",
    contributedOn: formData.get("contributedOn"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifique os campos." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Faça login para adicionar contribuições." };
  const { error } = await supabase.from("goal_contributions").insert({
    user_id: user.id,
    goal_id: parsed.data.goalId,
    amount_cents: parsed.data.amountCents,
    note: parsed.data.note,
    contributed_on: parsed.data.contributedOn,
  });
  if (error) return { error: "Não foi possível registrar a contribuição." };
  revalidatePath("/");
  revalidatePath("/metas");
  return { success: true };
}

export async function setFeaturedGoalAction(goalId: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };
  await supabase.from("goals").update({ is_featured: false }).eq("user_id", user.id);
  const { error } = await supabase.from("goals").update({ is_featured: true }).eq("id", goalId).eq("user_id", user.id);
  if (error) return { error: "Não foi possível atualizar a meta principal." };
  revalidatePath("/");
  revalidatePath("/metas");
  return {};
}

export async function deleteGoalAction(goalId: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autorizado." };
  const { error } = await supabase.from("goals").delete().eq("id", goalId).eq("user_id", user.id);
  if (error) return { error: "Não foi possível excluir a meta." };
  revalidatePath("/");
  revalidatePath("/metas");
  return {};
}
