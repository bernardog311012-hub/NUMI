"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createTransactionSchema } from "@/lib/validation/finance";

export interface TransactionActionState {
  error?: string;
  success?: boolean;
}

export async function createTransactionAction(
  _prevState: TransactionActionState,
  formData: FormData
): Promise<TransactionActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const parsed = createTransactionSchema.safeParse({
    type: formData.get("type"),
    description: formData.get("description"),
    amountCents: formData.get("amount"),
    categoryId: formData.get("categoryId"),
    occurredOn: formData.get("occurredOn"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifique os campos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login para registrar movimentações." };
  }

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    type: parsed.data.type,
    description: parsed.data.description,
    amount_cents: parsed.data.amountCents,
    category_id: parsed.data.categoryId,
    occurred_on: parsed.data.occurredOn,
  });

  if (error) {
    return { error: "Não foi possível salvar agora. Tente novamente." };
  }

  revalidatePath("/");
  revalidatePath("/dinheiro");
  return { success: true };
}

export async function deleteTransactionAction(id: string): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autorizado." };
  }

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Não foi possível excluir a movimentação." };
  }

  revalidatePath("/");
  revalidatePath("/dinheiro");
  return {};
}
