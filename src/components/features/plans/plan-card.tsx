import * as React from "react";
import { cn } from "@/lib/utils";
import { Crown, Loader2, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Plan } from "@/lib/domain/plans";

const ICONS: Record<Plan["kind"], React.ElementType> = {
  free: TrendingUp,
  plus: Crown,
  family: Users,
};

const CHIP_TONE: Record<Plan["kind"], "mint" | "lavender" | "yellow"> = {
  free: "mint",
  plus: "lavender",
  family: "yellow",
};

interface PlanCardProps {
  plan: Plan;
  action: (formData: FormData) => void | Promise<void>;
  planValue?: string;
  priceIdValue?: string;
  intervalValue?: string;
  label: string;
  pending: boolean;
  disabled?: boolean;
}

export function PlanCard({
  plan,
  action,
  planValue,
  priceIdValue,
  intervalValue,
  label,
  pending,
  disabled,
}: PlanCardProps) {
  const Icon = ICONS[plan.kind];
  const tone = CHIP_TONE[plan.kind];

  return (
    <Card className="card-hover flex flex-col h-full border" tone={plan.color}>
      <div className="flex items-center gap-2">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone === "mint" ? "bg-mint-soft text-primary" : tone === "lavender" ? "bg-lavender-soft text-secondary" : "bg-yellow-soft text-[#8A5A00]"}`}>
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
        <h3 className="font-display text-[18px] font-bold text-deep-purple">{plan.name}</h3>
      </div>

      {plan.paid ? (
        <span className={`inline-flex items-center gap-1 rounded-full bg-${tone}-soft text-${tone === "lavender" ? "secondary" : tone === "yellow" ? "#8A5A00" : "primary"} px-3 py-1 text-[12px] font-semibold`}>
          Assinatura • Stripe
        </span>
      ) : (
        <Chip tone="mint">Grátis</Chip>
      )}

      <p className="mt-3 font-display text-[17px] font-bold text-deep-purple tabular-nums">
        {plan.priceText}
      </p>

      {plan.paid ? (
        <p className="mt-1 text-[12px] text-deep-purple-muted">
          Pagamento via Stripe Checkout. Cancelamento a qualquer momento.
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-[13px] text-deep-purple-muted">
              <span className="mt-0.5 shrink-0 h-1 w-1 rounded-full bg-mint" />
              {feature}
            </li>
          ))}
        </ul>
      )}

      <form action={action} className="mt-auto pt-4">
        {planValue && <input type="hidden" name="plan" value={planValue} />}
        {priceIdValue && <input type="hidden" name="priceId" value={priceIdValue} />}
        {intervalValue && <input type="hidden" name="interval" value={intervalValue} />}
        <Button
          type="submit"
          variant={plan.paid ? "secondary" : "primary"}
          size="lg"
          className="w-full"
          disabled={disabled || pending}
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {plan.paid ? "Criando checkout…" : "Selecionando…"}
            </>
          ) : (
            label
          )}
        </Button>
      </form>
    </Card>
  );
}
