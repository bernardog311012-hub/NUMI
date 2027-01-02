"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Lock, RefreshCw, Clock } from "lucide-react";
import {
  cancelSubscriptionAction,
  createCustomerPortalAction,
  type StripeActionState,
} from "@/actions/stripe";
import { PLANS, isPaidPlan } from "@/lib/domain/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";

const initialState: StripeActionState = {};

interface SubscriptionManagerProps {
  /** Plano atual do usuário (ex: "plus", "family", "free"). */
  currentPlan: string | null;
  /** ID da assinatura no Stripe, se houver. */
  stripeSubscriptionId?: string | null;
  /** Status da assinatura. */
  subscriptionStatus?: string | null;
  /** Data do fim do período atual. */
  currentPeriodEnd?: string | null;
  /** Se o cancelamento ao fim do período está ativado. */
  cancelAtPeriodEnd?: boolean | null;
}

type SubscriptionData = {
  plan: string | null;
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean | null;
} | null;

/**
 * Componente de gerenciamento de assinatura. Exibe os detalhes da assinatura
 * ativa e permite cancelar ou abrir o portal do cliente (Stripe Billing Portal).
 * Todas as mutações são feitas por Server Actions — o frontend nunca altera
 * o banco diretamente.
 */
export function SubscriptionManager({
  currentPlan,
  stripeSubscriptionId,
  subscriptionStatus,
  currentPeriodEnd,
  cancelAtPeriodEnd,
}: SubscriptionManagerProps) {
  const [portalState, createPortal, isPortalPending] = useActionState(
    createCustomerPortalAction,
    initialState
  );
  const [cancelState, cancelSub, isCancelPending] = useActionState(
    cancelSubscriptionAction,
    initialState
  );
  const [data, setData] = useState<SubscriptionData>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [portalUrl, setPortalUrl] = useState<string | null>(null);

  useEffect(() => {
    setData({
      plan: currentPlan ?? null,
      status: subscriptionStatus ?? null,
      currentPeriodEnd: currentPeriodEnd ?? null,
      cancelAtPeriodEnd: cancelAtPeriodEnd ?? null,
    });
    setIsLoading(false);
  }, [currentPlan, subscriptionStatus, currentPeriodEnd, cancelAtPeriodEnd]);

  const isPaid = isPaidPlan(data?.plan as any);
  const activeSubscription = isPaid && data?.status === "active";
  const pastDue = data?.status === "past_due";

  const handleOpenPortal = () => {
    if (portalState.ok && portalState.url) {
      setPortalUrl(portalState.url);
    }
  };

  const handleCancel = () => {
    if (!stripeSubscriptionId) return;
    const formData = new FormData();
    formData.append("subscriptionId", stripeSubscriptionId);
    cancelSub(formData);
  };

  const periodEndText = data?.currentPeriodEnd
    ? new Date(data.currentPeriodEnd).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  if (isLoading) {
    return (
      <Card className="p-6 text-center">
        <Loader2 className="h-5 w-5 mx-auto text-deep-purple-muted animate-spin mb-3" />
        <p className="text-[13px] text-deep-purple-muted">Carregando assinatura…</p>
      </Card>
    );
  }

  if (!isPaid) {
    return (
      <Card tone="mint" className="border border-mint/60 p-6">
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div className="min-w-0">
            <h3 className="font-display text-[16px] font-bold text-deep-purple">
              Plano Gratuito
            </h3>
            <p className="mt-0.5 text-[13px] text-deep-purple-muted">
              Você está usando a NUMI gratuitamente. Sem cobranças, sem renovação
              automática. Escolha um plano pago para desbloquear benefícios
              adicionais.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const planName = PLANS[data?.plan as keyof typeof PLANS]?.name ?? data?.plan ?? "";

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3 mb-4">
        <Lock className="h-5 w-5 shrink-0 text-secondary mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-bold text-deep-purple">
            Sua assinatura
          </h3>
          <p className="mt-0.5 text-[13px] text-deep-purple-muted">
            Plano <span className="font-semibold">{planName}</span>
          </p>
        </div>
      </div>

      <div className="space-y-3 text-[13px] text-deep-purple-muted mb-6">
        <p>
          <span className="font-semibold">Status:</span>{" "}
          {pastDue ? (
            <span className="text-tertiary font-semibold">Pagamento pendente</span>
          ) : (
            <span className={cancelAtPeriodEnd ? "text-tertiary" : "text-primary"}>
              {cancelAtPeriodEnd ? "Ativa (será cancelada ao fim do período)" : "Ativa"}
            </span>
          )}
        </p>
        {periodEndText && (
          <p>
            <span className="font-semibold">Próximo vencimento:</span> {periodEndText}
          </p>
        )}
        {stripeSubscriptionId && (
          <p>
            <span className="font-semibold">ID da assinatura:</span>{" "}
            <span className="font-mono text-[11px] break-all">{stripeSubscriptionId}</span>
          </p>
        )}
      </div>

      {portalUrl ? (
        <div className="mb-4">
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5"
          >
            <RefreshCw className="h-4 w-4" /> Abrir portal do Stripe (gerenciar meio de pagamento)
          </a>
        </div>
      ) : portalState.ok ? (
        <div className="mb-4">
          <a
            href={portalState.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5"
          >
            <RefreshCw className="h-4 w-4" /> Abrir portal do Stripe (gerenciar meio de pagamento)
          </a>
        </div>
      ) : (
        <Button
          onClick={handleOpenPortal}
          variant="primary"
          size="sm"
          className="w-full"
          disabled={isPortalPending}
        >
          {isPortalPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Abrindo…
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" /> Gerenciar assinatura
            </>
          )}
        </Button>
      )}

      <p className="text-[12px] text-deep-purple-muted/80 mt-3 mb-6">
        No portal do Stripe você pode atualizar o meio de pagamento, baixar faturas
        e gerenciar sua assinatura.
      </p>

      {activeSubscription && !pastDue && !cancelAtPeriodEnd && (
        <div className="mt-4">
          <Button
            variant="soft-peach"
            size="sm"
            className="w-full"
            disabled={isCancelPending}
            onClick={handleCancel}
          >
            {isCancelPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Cancelando…
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-2" /> Cancelar assinatura
              </>
            )}
          </Button>
          {cancelState.ok && (
            <p className="mt-2 text-[12px] text-success font-medium">
              Cancelamento solicitado. O acesso continua até o fim do período
              pago.
            </p>
          )}
          {cancelState.error && (
            <p className="mt-2 text-[12px] text-error font-medium">
              {cancelState.error}
            </p>
          )}
        </div>
      )}

      {cancelAtPeriodEnd && (
        <p className="mt-4 text-[12px] text-tertiary">
          Sua assinatura será cancelada automaticamente ao fim do período
          corrente. Você mantém acesso até essa data.
        </p>
      )}
    </Card>
  );
}
