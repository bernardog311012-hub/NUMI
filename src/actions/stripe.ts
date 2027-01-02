"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe/server";
import { PLANS, isPaidPlan, type PlanKind } from "@/lib/domain/plans";

export interface StripeActionState { error?: string; ok?: boolean; url?: string; }

const initialState: StripeActionState = {};

export { initialState };

/**
 * Mapeia preço do Stripe -> plano da NUMI.
 * Os IDs de preço devem ser configurados via variáveis de ambiente para
 * evitar dependência de valores hardcoded. Como fallback, mapeia os IDs
 * informados pelo produto (modo de teste).
 */
const PRICE_ID_TO_PLAN: Record<string, PlanKind> = {
  // NUMI Plus — mensal e anual
  [process.env.STRIPE_PRICE_PLUS_MONTHLY ?? ""]: "plus",
  [process.env.STRIPE_PRICE_PLUS_YEARLY ?? ""]: "plus",
  // NUMI Family — mensal e anual
  [process.env.STRIPE_PRICE_FAMILY_MONTHLY ?? ""]: "family",
  [process.env.STRIPE_PRICE_FAMILY_YEARLY ?? ""]: "family",
};

// Remove chaves vazias (variáveis ainda não configuradas)
Object.keys(PRICE_ID_TO_PLAN).forEach((k) => {
  if (!k) delete PRICE_ID_TO_PLAN[k];
});

const checkoutSchema = z.object({
  plan: z.enum(["plus", "family"]),
  priceId: z.string().min(1, "Preço inválido."),
  interval: z.enum(["month", "year"]),
});

/**
 * Cria uma sessão de Stripe Checkout para assinatura de um plano pago.
 * A sessão é vinculada ao cliente do Stripe do usuário (criado se necessário).
 * Após o pagamento, o webhook do Stripe confirma e atualiza o Supabase.
 */
export async function createCheckoutSessionAction(
  _prevState: StripeActionState,
  formData: FormData
): Promise<StripeActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };

  const parsed = checkoutSchema.safeParse({
    plan: formData.get("plan"),
    priceId: formData.get("priceId"),
    interval: formData.get("interval"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const { plan, priceId, interval } = parsed.data;

  // Valida que o preço corresponde ao plano escolhido (não confia cegamente no frontend)
  const planFromPrice = PRICE_ID_TO_PLAN[priceId];
  if (!planFromPrice || planFromPrice !== plan) {
    return { error: "O preço selecionado não corresponde ao plano escolhido." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Não autorizado." };

  const stripe = getStripe();

  // Busca perfil para recuperar stripe_customer_id (se já existe)
  let profile;
  try {
    const { data } = await supabase
      .from("profiles")
      .select("stripe_customer_id, plan")
      .eq("id", user.id)
      .single();
    profile = data;
  } catch {
    profile = null;
  }

  let customerId = profile?.stripe_customer_id ?? null;

  // Cria o cliente no Stripe se ainda não existir
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      metadata: {
        supabase_user_id: user.id,
      },
    });
    customerId = customer.id;

    // Salva o customer_id no perfil
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    if (updateError) return { error: "Não foi possível salvar o cliente de pagamento." };
  }

  // URLs de sucesso e cancelamento (mesmo domínio da aplicação)
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (typeof process.env.VERCEL_URL === "string" ? `https://${process.env.VERCEL_URL}` : "");
  const successUrl = `${origin}/planos/sucesso?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${origin}/planos?canceled=1`;

  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_update: {
        address: "auto",
        name: "auto",
      },
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        supabase_user_id: user.id,
        plan,
        interval,
      },
      // Permite que o cliente retorne ao NUMI após o pagamento
      payment_method_collection: "if_required",
      subscription_data: {
        metadata: {
          supabase_user_id: user.id,
          plan,
        },
      },
    });

    if (!session.url) return { error: "Não foi possível criar a sessão de checkout." };

    return { ok: true, url: session.url };
  } catch (err) {
    console.error("Erro ao criar sessão de checkout:", err);
    return { error: "Não foi possível iniciar o checkout. Tente novamente." };
  }
}

/**
 * Cria uma sessão do Stripe Customer Portal para o usuário gerenciar
 * sua assinatura (atualizar meio de pagamento, cancelar, etc.).
 */
export async function createCustomerPortalAction(
  _prevState: StripeActionState,
  _formData: FormData
): Promise<StripeActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Não autorizado." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  const customerId = profile?.stripe_customer_id;
  if (!customerId) return { error: "Nenhum cliente de pagamento encontrado." };

  const stripe = getStripe();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (typeof process.env.VERCEL_URL === "string" ? `https://${process.env.VERCEL_URL}` : "");
  const returnUrl = `${origin}/perfil`;

  try {
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return { ok: true, url: portalSession.url };
  } catch (err) {
    console.error("Erro ao criar sessão do portal:", err);
    return { error: "Não foi possível abrir o portal de assinatura. Tente novamente." };
  }
}

/**
 * Cancela a assinatura ativa do usuário no Stripe.
 * O cancelamento entra em vigor ao fim do período atual (cancel_at_period_end).
 */
export async function cancelSubscriptionAction(
  _prevState: StripeActionState,
  formData: FormData
): Promise<StripeActionState> {
  if (!isSupabaseConfigured()) return { error: "Supabase não configurado." };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Não autorizado." };

  const subscriptionId = formData.get("subscriptionId") as string;
  if (!subscriptionId || !subscriptionId.startsWith("sub_")) {
    return { error: "ID de assinatura inválido." };
  }

  const stripe = getStripe();

  try {
    // Verifica que a assinatura pertence ao usuário antes de cancelar
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("stripe_subscription_id, status, plan")
      .eq("user_id", user.id)
      .eq("stripe_subscription_id", subscriptionId)
      .maybeSingle();

    if (!subscription) {
      return { error: "Assinatura não encontrada." };
    }

    if (subscription.status === "canceled") {
      return { error: "Esta assinatura já está cancelada." };
    }

    const updated = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });

    return { ok: true };
  } catch (err) {
    console.error("Erro ao cancelar assinatura:", err);
    return { error: "Não foi possível cancelar a assinatura. Tente novamente." };
  }
}
