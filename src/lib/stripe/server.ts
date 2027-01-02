import Stripe from "stripe";

/**
 * Instância do Stripe configurada para o servidor.
 *
 * Nunca expõe a chave secreta no frontend. Usada apenas em Server Actions
 * e Route Handlers para criar sessões de Checkout, validar webhooks e
 * gerenciar clientes e assinaturas.
 */
export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "STRIPE_SECRET_KEY não configurada. Defina no .env.local antes de usar pagamentos."
    );
  }
  return new Stripe(secretKey, {
    // Informa a aplicação no Stripe para fins de suporte e analytics.
    appInfo: {
      name: "NUMI",
      version: "0.1.0",
    },
  });
}

/**
 * Chave pública do Stripe, exposta com cautela apenas no frontend
 * para inicializar o Stripe Elements (quando aplicável).
 * Não permite operações sensíveis.
 */
export function getStripePublishableKey() {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error(
      "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY não configurada. Defina no .env.local."
    );
  }
  return key;
}

/**
 * Segredo do webhook, usado para validar a assinatura dos eventos
 * recebidos do Stripe. Nunca exposto no frontend.
 */
export function getStripeWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error(
      "STRIPE_WEBHOOK_SECRET não configurada. Defina no .env.local."
    );
  }
  return secret;
}
