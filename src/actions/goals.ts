"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { addContributionSchema, createGoalSchema } from "@/lib/validation/goals";

export interface GoalActionState {
  error?: string;
  success?: boolean;
}

export async function createGoalAction(
  _prevState: GoalActionState,
  formData: FormData
): Promise<GoalActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const parsed = createGoalSchema.safeParse({
    title: formData.get("title"),
    targetAmountCents: formData.get("targetAmount"),
    deadlineDate: formData.get("deadlineDate") ?? "",
    visualKey: formData.get("visualKey") ?? "target",
    colorToken: formData.get("colorToken") ?? "mint",
    isFeatured: formData.get("isFeatured") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifique os campos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login para criar metas." };
  }

  // If this goal should be featured, clear the flag on others first.
  if (parsed.data.isFeatured) {
    await supabase
      .from("goals")
      .update({ is_featured: false })
      .eq("user_id", user.id);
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

  if (error) {
    console.error("[createGoalAction]", error);
    return {
      error:
        process.env.NODE_ENV === "development"
          ? `Erro ao criar meta: ${error.message}`
          : "Não foi possível criar a meta agora. Tente novamente.",
    };
  }

  revalidatePath("/");
  revalidatePath("/metas");
  return { success: true };
}

export async function addGoalContributionAction(
  _prevState: GoalActionState,
  formData: FormData
): Promise<GoalActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const parsed = addContributionSchema.safeParse({
    goalId: formData.get("goalId"),
    amountCents: formData.get("amount"),
    note: formData.get("note") ?? "",
    contributedOn: formData.get("contributedOn"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifique os campos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login para adicionar contribuições." };
  }

  // Separate reserve model (decision 2a): does NOT create a transaction debit.
  const { error } = await supabase.from("goal_contributions").insert({
    user_id: user.id,
    goal_id: parsed.data.goalId,
    amount_cents: parsed.data.amountCents,
    note: parsed.data.note,
    contributed_on: parsed.data.contributedOn,
  });

  if (error) {
    console.error("[addGoalContributionAction]", error);
    return {
      error:
        process.env.NODE_ENV === "development"
          ? `Erro ao registrar contribuição: ${error.message}`
          : "Não foi possível registrar a contribuição.",
    };
  }

  revalidatePath("/");
  revalidatePath("/metas");
  return { success: true };
}

export async function setFeaturedGoalAction(goalId: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autorizado." };

  await supabase
    .from("goals")
    .update({ is_featured: false })
    .eq("user_id", user.id);

  const { error } = await supabase
    .from("goals")
    .update({ is_featured: true })
    .eq("id", goalId)
    .eq("user_id", user.id);

  if (error) return { error: "Não foi possível atualizar a meta principal." };

  revalidatePath("/");
  revalidatePath("/metas");
  return {};
}

export async function deleteGoalAction(goalId: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autorizado." };

  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("id", goalId)
    .eq("user_id", user.id);

  if (error) return { error: "Não foi possível excluir a meta." };

  revalidatePath("/");
  revalidatePath("/metas");
  return {};
}
