"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function completeLessonAction(
  lessonId: string,
  moduleSlug: string,
  quizScore: number
): Promise<{ error?: string; ok?: boolean }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase não configurado." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Faça login para salvar seu progresso." };
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(quizScore)));

  const { error } = await supabase.from("user_lesson_progress").upsert(
    {
      user_id: user.id,
      lesson_id: lessonId,
      quiz_score: clampedScore,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id", ignoreDuplicates: true }
  );

  if (error) {
    console.error("[completeLessonAction]", error);
    return { error: "Não foi possível salvar seu progresso agora." };
  }

  revalidatePath("/aprender");
  revalidatePath(`/aprender/${moduleSlug}`);
  revalidatePath("/evolucao");
  revalidatePath("/perfil");
  return { ok: true };
}
