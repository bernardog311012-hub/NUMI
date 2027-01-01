"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signUpSchema } from "@/lib/validation/auth";

export interface AuthActionState { error?: string; success?: string; }

export async function signInAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mail ou senha incorretos. Tente novamente." };
  redirect("/");
}

export async function signUpAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
    birthYear: formData.get("birthYear"),
    parentalConsent: formData.get("parentalConsent") === "on",
    acceptedPrivacy: formData.get("acceptedPrivacy") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifique os dados informados." };
  const supabase = await createClient();
  const { error, data } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
        birth_year: parsed.data.birthYear,
        parental_consent_declared: parsed.data.parentalConsent,
      },
    },
  });
  if (error) return { error: "Não foi possível criar a conta. Verifique os dados e tente novamente." };
  if (data.session) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // Garante o perfil e já direciona o novo usuário para a escolha de planos.
      await supabase.from("profiles").upsert({
        id: user.id,
        display_name: parsed.data.displayName,
        birth_year: parsed.data.birthYear,
        updated_at: new Date().toISOString(),
      });
      redirect("/planos");
    }
    redirect("/");
  }
  return { success: "Conta criada! Confira seu e-mail para confirmar o cadastro e entrar." };
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/boas-vindas");
}
