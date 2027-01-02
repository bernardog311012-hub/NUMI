import type Stripe from "stripe";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getStripe, getStripeWebhookSecret } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Webhook do Stripe.
 *
 * Valida a assinatura de cada evento, implementa idempotência (não processa
 * o mesmo evento duas vezes) e atualiza o Supabase apenas pelo backend.
 *
 * Eventos tratados:
 * - checkout.session.completed: ativa plano após pagamento confirmado
 * - customer.subscription.updated: atualiza status/plano/preço
 * - customer.subscription.deleted: cancela/plano volta para gratuito
 * - invoice.payment_failed: marca assinatura como past_due
 * - invoice.payment_succeeded: renova assinatura ativa
 *
 * Este endpoint está acessível em /api/stripe/webhook (configurado no
 * Dashboard do Stripe como URL de recebimento de eventos).
 */

const RELEVANT_EVENTS = new Set([
  "checkout.session.completed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.payment_failed",
  "invoice.payment_succeeded",
]);

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = getStripeWebhookSecret();

  const headerList = await headers();
  const signature = headerList.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Falta assinatura do webhook." }, { status: 400 });
  }

  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Erro ao validar assinatura do webhook:", err);
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 400 });
  }

  if (!RELEVANT_EVENTS.has(event.type as string)) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  // Idempotência: verifica se o evento já foi processado.
  const supabase = await createClient();
  const { data: already } = await supabase
    .from("stripe_events")
    .select("id")
    .eq("stripe_event_id", event.id)
    .maybeSingle();

  if (already) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;
      default:
        break;
    }

    // Registra o evento como processado (idempotência)
    await supabase.from("stripe_events").insert({
      stripe_event_id: event.id,
      type: event.type,
      processed_at: new Date().toISOString(),
    });

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error(`Erro ao processar evento ${event.type}:`, err);
    return NextResponse.json({ error: "Erro ao processar evento." }, { status: 500 });
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const supabase = await createClient();
  const userId = session.metadata?.supabase_user_id;
  const plan = session.metadata?.plan as "plus" | "family" | undefined;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!userId || !plan || !customerId || !subscriptionId) {
    throw new Error("checkout.session.completed sem metadados suficientes.");
  }

  // Busca a assinatura no Stripe para obter preço e datas
  const stripe = getStripe();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const item = subscription.items.data[0];
  const priceId = item?.price.id ?? null;
  const status = subscription.status as string;
  // Em Stripe SDK v23+, current_period_start/end estão no SubscriptionItem.
  const currentPeriodStart = item?.current_period_start
    ? new Date(item.current_period_start * 1000).toISOString()
    : null;
  const currentPeriodEnd = item?.current_period_end
    ? new Date(item.current_period_end * 1000).toISOString()
    : null;
  const cancelAtPeriodEnd = subscription.cancel_at_period_end;
  const canceledAt = subscription.canceled_at
    ? new Date(subscription.canceled_at * 1000).toISOString()
    : null;

  // Garante que o customer_id esteja salvo no profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.stripe_customer_id) {
    await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
      .eq("id", userId);
  }

  // Upsert da assinatura
  await supabase.from("subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    stripe_price_id: priceId ?? null,
    plan,
    status,
    cancel_at_period_end: cancelAtPeriodEnd ?? false,
    canceled_at: canceledAt ?? null,
    current_period_start: currentPeriodStart ?? null,
    current_period_end: currentPeriodEnd ?? null,
    updated_at: new Date().toISOString(),
  });

  // Atualiza o plano no profile (apenas pelo servidor)
  await supabase
    .from("profiles")
    .update({ plan, updated_at: new Date().toISOString() })
    .eq("id", userId);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const supabase = await createClient();
  const subscriptionId = subscription.id;
  const customerId = subscription.customer as string;
  const plan = subscription.metadata?.plan as "plus" | "family" | undefined;
  const status = subscription.status as string;
  const cancelAtPeriodEnd = subscription.cancel_at_period_end;
  const canceledAt = subscription.canceled_at
    ? new Date(subscription.canceled_at * 1000).toISOString()
    : null;
  const item = subscription.items.data[0];
  // Em Stripe SDK v23+, current_period_start/end estão no SubscriptionItem.
  const currentPeriodStart = item?.current_period_start
    ? new Date(item.current_period_start * 1000).toISOString()
    : null;
  const currentPeriodEnd = item?.current_period_end
    ? new Date(item.current_period_end * 1000).toISOString()
    : null;
  const priceId = item?.price.id ?? null;

  // Acha o usuário pelo customer_id (mais confiável que metadata)
  let userId = subscription.metadata?.supabase_user_id;
  if (!userId && customerId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();
    userId = profile?.id ?? null;
  }

  if (!userId) {
    throw new Error("customer.subscription.updated sem usuário identificável.");
  }

  await supabase.from("subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    stripe_price_id: priceId,
    plan: plan ?? "plus",
    status,
    cancel_at_period_end: cancelAtPeriodEnd ?? false,
    canceled_at: canceledAt ?? null,
    current_period_start: currentPeriodStart ?? null,
    current_period_end: currentPeriodEnd ?? null,
    updated_at: new Date().toISOString(),
  });

  // Se a assinatura ficou ativa, garante que o plano no profile esteja correto
  if (status === "active" && plan) {
    await supabase
      .from("profiles")
      .update({ plan, updated_at: new Date().toISOString() })
      .eq("id", userId);
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const supabase = await createClient();
  const subscriptionId = subscription.id;
  const customerId = subscription.customer as string;

  let userId = subscription.metadata?.supabase_user_id;
  if (!userId && customerId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();
    userId = profile?.id ?? null;
  }

  if (!userId) {
    throw new Error("customer.subscription.deleted sem usuário identificável.");
  }

  // Marca como cancelada e volta o plano para gratuito
  await supabase.from("subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscriptionId,
    plan: "plus",
    status: "canceled",
    cancel_at_period_end: true,
    canceled_at: new Date().toISOString(),
    current_period_start: null,
    current_period_end: null,
    updated_at: new Date().toISOString(),
  });

  await supabase
    .from("profiles")
    .update({ plan: "free", updated_at: new Date().toISOString() })
    .eq("id", userId);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const supabase = await createClient();
  const rawSubscription =
    (invoice as any).subscription_details?.subscription ?? null;
  const subscriptionId =
    typeof rawSubscription === "string"
      ? rawSubscription
      : rawSubscription?.id ?? null;
  if (!subscriptionId) return;

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_subscription_id", subscriptionId)
    .maybeSingle();

  if (!subscription) return;

  await supabase
    .from("subscriptions")
    .update({ status: "past_due", updated_at: new Date().toISOString() })
    .eq("user_id", subscription.user_id);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const supabase = await createClient();
  const rawSubscription =
    (invoice as any).subscription_details?.subscription ?? null;
  const subscriptionId =
    typeof rawSubscription === "string"
      ? rawSubscription
      : rawSubscription?.id ?? null;
  if (!subscriptionId) return;

  const stripe = getStripe();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const status = subscription.status as string;
  const item = subscription.items.data[0];
  // Em Stripe SDK v23+, current_period_end está no SubscriptionItem.
  const currentPeriodEnd = item?.current_period_end
    ? new Date(item.current_period_end * 1000).toISOString()
    : null;
  const plan = subscription.metadata?.plan as "plus" | "family" | undefined;

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_subscription_id", subscriptionId)
    .maybeSingle();

  if (!sub) return;

  const updateData: Record<string, unknown> = {
    status,
    current_period_end: currentPeriodEnd ?? null,
    updated_at: new Date().toISOString(),
  };
  if (plan) updateData.plan = plan;

  await supabase.from("subscriptions").update(updateData).eq("user_id", sub.user_id);

  if (status === "active" && plan) {
    await supabase
      .from("profiles")
      .update({ plan, updated_at: new Date().toISOString() })
      .eq("id", sub.user_id);
  }
}
