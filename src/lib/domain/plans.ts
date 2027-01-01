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
    features: [
      "Benefícios exclusivos do NUMI Plus",
      "Contratação via NUMI Pay (em breve)",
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
    features: [
      "Benefícios exclusivos do NUMI Family",
      "Contratação via NUMI Pay (em breve)",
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
  return "Cobrança via NUMI Pay (em breve) — nenhum pagamento processado agora.";
}
