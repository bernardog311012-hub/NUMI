"use client";

import { useActionState, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import {
  createPlanIntentAction,
  selectFreePlanAction,
  type PlanActionState,
} from "@/actions/plans";
import { PLANS, isPaidPlan, type PlanKind } from "@/lib/domain/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlanCard } from "./plan-card";

const initialState: PlanActionState = {};

interface PlansClientProps {
  pendingIntent: { plan: string } | null;
  /** Plano atual do usuário (null se ainda não escolheu). */
  currentPlan: string | null;
  /** Coluna `plan` existe em profiles (essencial para qualquer plano). */
  dbReady?: boolean;
  /** Tabela `plan_intents` existe (necessária apenas para planos pagos). */
  planIntentsReady?: boolean;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-error/25 bg-error-container/70 px-4 py-3 text-[13px] font-medium text-on-error-container">
      {message}
    </div>
  );
}

export function PlansClient({
  pendingIntent,
  currentPlan,
  dbReady = true,
  planIntentsReady = true,
}: PlansClientProps) {
  const [dismissedIntent, setDismissedIntent] = useState(false);
  const [freeState, selectFree, isFreePending] = useActionState(selectFreePlanAction, initialState);
  const [intentState, createIntent, isIntentPending] = useActionState(createPlanIntentAction, initialState);

  // Uma intenção pendente (vinda do servidor ou registrada agora) indica que
  // o usuário já iniciou a contratação de um plano pago.
  const rawIntentPlan =
    pendingIntent?.plan ?? (intentState.ok ? intentState.plan : null);
  const intentPlan =
    rawIntentPlan ? (PLANS[rawIntentPlan as keyof typeof PLANS] ?? null) : null;
  const activeIntent = intentPlan ? { plan: rawIntentPlan } : null;
  const plansBlocked = Boolean(activeIntent);

  // Quando o banco ainda não tem a coluna `plan`, avisamos claramente.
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
            no SQL Editor do projeto antes de selecionar um plano.
          </p>
        </div>
      </div>
    </Card>
  ) : null;

  const currentPlanConfig = currentPlan ? PLANS[currentPlan as keyof typeof PLANS] : null;

  return (
    <>
      {migrationNotice}

      {freeState.error && <ErrorBanner message={freeState.error} />}
      {intentState.error && <ErrorBanner message={intentState.error} />}

      {activeIntent && !dismissedIntent && (
        <Card tone="mint" className="border border-mint/60">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-primary mt-0.5" />
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-bold text-deep-purple">
                Intenção de contratação registrada
              </h3>
              <p className="mt-0.5 text-[13px] text-deep-purple-muted">
                Você escolheu contratar o{" "}
                <strong>{intentPlan?.name ?? activeIntent.plan}</strong>.
                A ativação do plano depende de uma confirmação real de pagamento
                via NUMI Pay (em breve) — nenhum pagamento foi processado agora.
              </p>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-deep-purple-muted">
            Enquanto o pagamento não é confirmado, você continua usando a NUMI
            gratuitamente.
          </p>
          <div className="mt-4">
            <Button variant="ghost" size="md" onClick={() => setDismissedIntent(true)}>
              Fechar
            </Button>
          </div>
        </Card>
      )}

      <section className="space-y-5">
        <div className="space-y-2">
          <h2 className="font-display text-[24px] font-bold tracking-tight text-deep-purple">Escolha seu plano</h2>
          <p className="text-[14px] text-deep-purple-muted">
            Defina como você quer usar a NUMI. A escolha do Gratuito é
            registrada imediatamente; planos pagos iniciam a contratação e são
            ativados somente após confirmação de pagamento.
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

            // Gratuito: disponível se dbReady (coluna plan existe).
            // Planos pagos: disponíveis se dbReady E planIntentsReady.
            const disabled =
              !dbReady ||
              (paid && !planIntentsReady) ||
              (paid && plansBlocked) ||
              alreadyHas;

            return (
              <PlanCard
                key={plan.kind}
                plan={plan}
                action={paid ? createIntent : selectFree}
                planValue={paid ? plan.kind : undefined}
                label={
                  paid
                    ? alreadyHas
                      ? "Plano atual"
                      : `Assinar ${plan.name}`
                    : alreadyHas
                      ? "Plano atual"
                      : "Escolher Gratuito"
                }
                pending={paid ? isIntentPending : isFreePending}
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

        {!dbReady ? null : !planIntentsReady && (
          <p className="text-[12px] text-center text-tertiary">
            O plano Gratuito está disponível. Planos pagos serão liberados após
            aplicar a migration completa no Supabase.
          </p>
        )}

        {dbReady && planIntentsReady && (
          <p className="text-[12px] text-center text-deep-purple-muted">
            Dúvidas? A contratação de planos pagos será concluída pelo NUMI Pay.
          </p>
        )}
      </section>
    </>
  );
}
