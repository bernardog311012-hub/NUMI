"use client";

import { useActionState, useState } from "react";
import { Loader2, ShieldCheck, RefreshCw } from "lucide-react";
import {
  selectFreePlanAction,
  type PlanActionState,
} from "@/actions/plans";
import { createCheckoutSessionAction, type StripeActionState } from "@/actions/stripe";
import { PLANS, isPaidPlan, type PlanKind } from "@/lib/domain/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlanCard } from "./plan-card";

const initialPlanState: PlanActionState = {};
const initialStripeState: StripeActionState = {};

interface PlansClientProps {
  /** Coluna `plan` existe em profiles (essencial para qualquer plano). */
  dbReady?: boolean;
  /** Tabela `plan_intents` existe (mantida para compatibilidade). */
  planIntentsReady?: boolean;
  /** Tabela `subscriptions` existe (necessária para planos pagos via Stripe). */
  subscriptionsReady?: boolean;
  /** Plano atual do usuário (null se ainda não escolheu). */
  currentPlan: string | null;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-error/25 bg-error-container/70 px-4 py-3 text-[13px] font-medium text-on-error-container">
      {message}
    </div>
  );
}

export function PlansClient({
  currentPlan,
  dbReady = true,
  planIntentsReady = true,
  subscriptionsReady = true,
}: PlansClientProps) {
  const [freeState, selectFree, isFreePending] = useActionState(
    selectFreePlanAction,
    initialPlanState
  );
  const [stripeState, createCheckout, isCheckoutPending] = useActionState(
    createCheckoutSessionAction,
    initialStripeState
  );

  const currentPlanConfig = currentPlan ? PLANS[currentPlan as keyof typeof PLANS] : null;

  // O plano Gratuito fica bloqueado se o banco não estiver pronto.
  const freeDisabled = !dbReady;

  // Planos pagos ficam bloqueados se:
  // - banco não estiver pronto, ou
  // - tabela de assinaturas não existir, ou
  // - preços do Stripe não estiverem configurados (sem stripePriceMonthly/Yearly)
  const paidPlansReady = dbReady && subscriptionsReady;
  const plusReady = paidPlansReady && Boolean(PLANS.plus.stripePriceMonthly && PLANS.plus.stripePriceYearly);
  const familyReady = paidPlansReady && Boolean(PLANS.family.stripePriceMonthly && PLANS.family.stripePriceYearly);

  const migrationNotice = !dbReady ? (
    <Card tone="peach" className="border border-peach/60 mb-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-tertiary mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-bold text-deep-purple">
            Banco de dados não preparado para planos
          </h3>
          <p className="mt-0.5 text-[13px] text-deep-purple-muted">
            A migration de planos ainda não foi aplicada no Supabase. Execute o
            arquivo <code className="font-mono text-[11px]">supabase/migrations/20261231000004_add_plans.sql</code>
            e as migrations do Stripe no SQL Editor do projeto antes de selecionar um plano.
          </p>
        </div>
      </div>
    </Card>
  ) : null;

  const subscriptionsNotice = dbReady && !subscriptionsReady ? (
    <Card tone="peach" className="border border-peach/60 mb-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-tertiary mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-bold text-deep-purple">
            Tabela de assinaturas não encontrada
          </h3>
          <p className="mt-0.5 text-[13px] text-deep-purple-muted">
            Aplique as migrations do Stripe (<code className="font-mono text-[11px]">20270102000005_add_stripe_subscriptions.sql</code> e
            <code className="font-mono text-[11px]">20270102000006_add_stripe_events.sql</code>) no SQL Editor do Supabase
            antes de contratar um plano pago.
          </p>
        </div>
      </div>
    </Card>
  ) : null;

  const stripeConfigNotice = paidPlansReady && (!plusReady || !familyReady) ? (
    <Card tone="peach" className="border border-peach/60 mb-4">
      <div className="flex items-start gap-3">
        <RefreshCw className="h-5 w-5 shrink-0 text-tertiary mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-bold text-deep-purple">
            Preços do Stripe não configurados
          </h3>
          <p className="mt-0.5 text-[13px] text-deep-purple-muted">
            Defina as variáveis <code className="font-mono text-[11px]">STRIPE_PRICE_PLUS_MONTHLY</code>,
            <code className="font-mono text-[11px]">STRIPE_PRICE_PLUS_YEARLY</code>,
            <code className="font-mono text-[11px]">STRIPE_PRICE_FAMILY_MONTHLY</code> e
            <code className="font-mono text-[11px]">STRIPE_PRICE_FAMILY_YEARLY</code> no
            <code className="font-mono text-[11px]">.env.local</code> antes de contratar planos pagos.
          </p>
        </div>
      </div>
    </Card>
  ) : null;

  return (
    <>
      {migrationNotice}
      {subscriptionsNotice}
      {stripeConfigNotice}

      {freeState.error && <ErrorBanner message={freeState.error} />}
      {stripeState.error && <ErrorBanner message={stripeState.error} />}

      <section className="space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-[24px] font-bold tracking-tight text-deep-purple">Escolha seu plano</h2>
          <p className="text-[14px] text-deep-purple-muted">
            Defina como você quer usar a NUMI. A escolha do Gratuito é registrada
            imediatamente; planos pagos são contratados via Stripe Checkout e
            ativados após confirmação de pagamento.
          </p>
        </div>

        <p className="flex items-center gap-2 text-[13px] font-semibold text-deep-purple-muted">
          <span className="shrink-0 h-1.5 w-1.5 rounded-full bg-deep-purple-muted" />
          Plano atual:{" "}
          <span className="text-deep-purple">
            {currentPlanConfig?.name ?? "não definido"}
          </span>
        </p>

        <div className="grid gap-4 lg:grid-cols-3">
          {Object.values(PLANS).map((plan) => {
            const paid = isPaidPlan(plan.kind);
            const alreadyHas = currentPlan === plan.kind;

            // Gratuito: disponível se dbReady.
            // Planos pagos: disponíveis se dbReady, subscriptionsReady E preços configurados.
            let disabled: boolean;

            if (!dbReady) {
              disabled = true;
            } else if (paid && !subscriptionsReady) {
              disabled = true;
            } else if (paid && !alreadyHas && !planReady(plan)) {
              disabled = true;
            } else {
              disabled = alreadyHas;
            }

            return (
              <PlanCard
                key={plan.kind}
                plan={plan}
                action={paid ? createCheckout : selectFree}
                planValue={paid ? plan.kind : undefined}
                priceIdValue={paid ? (plan.stripePriceMonthly ?? undefined) : undefined}
                intervalValue={paid ? "month" : undefined}
                label={
                  paid
                    ? alreadyHas
                      ? "Plano atual"
                      : `Assinar ${plan.name}`
                    : alreadyHas
                      ? "Plano atual"
                      : "Escolher Gratuito"
                }
                pending={paid ? isCheckoutPending : isFreePending}
                disabled={disabled}
              />
            );
          })}
        </div>

        {!dbReady && (
          <p className="text-[12px] text-center text-tertiary">
            Os botões estão desabilitados até que a migration de planos seja
            aplicada no banco de dados.
          </p>
        )}

        {!dbReady ? null : !subscriptionsReady && (
          <p className="text-[12px] text-center text-tertiary">
            O plano Gratuito está disponível. Planos pagos serão liberados após
            aplicar as migrations do Stripe no Supabase.
          </p>
        )}

        {dbReady && subscriptionsReady && !plusReady && !familyReady && (
          <p className="text-[12px] text-center text-tertiary">
            Configure as variáveis de ambiente do Stripe para liberar planos pagos.
          </p>
        )}

        {dbReady && subscriptionsReady && plusReady && familyReady && (
          <p className="text-[12px] text-center text-deep-purple-muted">
            O pagamento é processado pelo Stripe. Nenhum dado de cartão é
            armazenado pela NUMI.
          </p>
        )}
      </section>
    </>
  );
}

/** Verifica se um plano pago tem preços do Stripe configurados para ambos os intervalos. */
function planReady(plan: (typeof PLANS)[keyof typeof PLANS]): boolean {
  if (!isPaidPlan(plan.kind)) return true;
  return Boolean(plan.stripePriceMonthly && plan.stripePriceYearly);
}
