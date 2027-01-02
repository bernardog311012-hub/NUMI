/**
 * Definições dos planos da NUMI.
 *
 * Ponto único de configuração de preços e benefícios. Quando o NUMI Pay
 * estiver ativo, esses valores são a fonte de verdade para o checkout —
 * nunca confie em preços enviados pelo frontend.
 */

export type PlanKind = "free" | "plus" | "family";

export interface Plan {
  readonly kind: PlanKind;
  readonly name: string;
  /** Texto do preço exibido ao usuário no card. */
  readonly priceText: string;
  /** Preço mensal em centavos (BRL). null se não aplicável. */
  readonly monthlyPriceCents: number | null;
  /** Preço anual em centavos (BRL). null se não aplicável. */
  readonly yearlyPriceCents: number | null;
  /** ID do preço do Stripe (mensal). Configurado via variável de ambiente. */
  readonly stripePriceMonthly: string | null;
  /** ID do preço do Stripe (anual). Configurado via variável de ambiente. */
  readonly stripePriceYearly: string | null;
  readonly features: readonly string[];
  /** Cor do token existente no design system (mint, lavender, yellow). */
  readonly color: "mint" | "lavender" | "yellow";
  readonly paid: boolean;
}

export const PLANS: Record<PlanKind, Plan> = {
  free: {
    kind: "free",
    name: "Gratuito",
    priceText: "Grátis",
    monthlyPriceCents: null,
    yearlyPriceCents: null,
    stripePriceMonthly: null,
    stripePriceYearly: null,
    features: [
      "Registro de receitas e despesas",
      "Metas financeiras",
      "Trilhas e conteúdos de aprendizado",
      "Acompanhamento de evolução",
    ],
    color: "mint",
    paid: false,
  },
  plus: {
    kind: "plus",
    name: "NUMI Plus",
    priceText: "R$ 9,90/mês ou R$ 99,00/ano",
    monthlyPriceCents: 990,
    yearlyPriceCents: 9900,
    stripePriceMonthly: envPrice("STRIPE_PRICE_PLUS_MONTHLY"),
    stripePriceYearly: envPrice("STRIPE_PRICE_PLUS_YEARLY"),
    features: [
      "Benefícios exclusivos do NUMI Plus",
      "Assinatura via Stripe Checkout",
    ],
    color: "lavender",
    paid: true,
  },
  family: {
    kind: "family",
    name: "NUMI Family",
    priceText: "R$ 19,90/mês ou R$ 199,00/ano",
    monthlyPriceCents: 1990,
    yearlyPriceCents: 19900,
    stripePriceMonthly: envPrice("STRIPE_PRICE_FAMILY_MONTHLY"),
    stripePriceYearly: envPrice("STRIPE_PRICE_FAMILY_YEARLY"),
    features: [
      "Benefícios exclusivos do NUMI Family",
      "Assinatura via Stripe Checkout",
    ],
    color: "yellow",
    paid: true,
  },
};

export function isPaidPlan(kind: PlanKind): boolean {
  return PLANS[kind].paid;
}

export function planPriceNote(kind: PlanKind): string {
  if (!isPaidPlan(kind)) return "";
  return "Cobrança via Stripe Checkout — nenhum pagamento processado até a confirmação.";
}

/**
 * Lê o ID de preço do Stripe de uma variável de ambiente.
 * Retorna null se a variável não estiver configurada (plano pago fica
 * bloqueado até que o preço seja definido).
 */
function envPrice(name: string): string | null {
  const value = process.env[name];
  return value && value.length > 0 ? value : null;
}
