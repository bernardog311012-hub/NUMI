"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const displayNameSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Informe pelo menos 2 letras.")
    .max(60, "Use no máximo 60 caracteres."),
});

export interface ProfileActionState {
  error?: string;
  success?: boolean;
}

export async function updateProfilePreferenceAction(
  field: "pref_habit_reminders" | "pref_goal_alerts" | "hide_balances",
  value: boolean
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autorizado." };

  const { error } = await supabase
    .from("profiles")
    .update({ [field]: value, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  if (error) {
    console.error("[updateProfilePreferenceAction]", error);
    return { error: "Não foi possível salvar a preferência." };
  }

  revalidatePath("/perfil");
  revalidatePath("/");
  return {};
}

export async function updateDisplayNameAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const parsed = displayNameSchema.safeParse({
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Nome inválido." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Faça login novamente." };

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { error: "Não foi possível atualizar seu nome." };
  }

  revalidatePath("/perfil");
  revalidatePath("/");
  return { success: true };
}

export async function exportUserDataAction(): Promise<{
  error?: string;
  json?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autorizado." };

  const [profile, transactions, goals, contributions, lessonProgress] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, birth_year, is_minor, parental_consent_status, created_at")
        .eq("id", user.id)
        .single(),
      supabase
        .from("transactions")
        .select("type, amount_cents, description, occurred_on, created_at")
        .eq("user_id", user.id)
        .order("occurred_on", { ascending: false }),
      supabase
        .from("goals")
        .select("title, target_amount_cents, deadline_date, status, created_at")
        .eq("user_id", user.id),
      supabase
        .from("goal_contributions")
        .select("goal_id, amount_cents, note, contributed_on")
        .eq("user_id", user.id),
      supabase
        .from("user_lesson_progress")
        .select("lesson_id, quiz_score, completed_at")
        .eq("user_id", user.id),
    ]);

  const payload = {
    exported_at: new Date().toISOString(),
    platform: "NUMI",
    profile: profile.data,
    transactions: transactions.data ?? [],
    goals: goals.data ?? [],
    goal_contributions: contributions.data ?? [],
    learning_progress: lessonProgress.data ?? [],
  };

  return { json: JSON.stringify(payload, null, 2) };
}
