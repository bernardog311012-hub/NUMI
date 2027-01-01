import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface UpgradePromptProps {
  /** Nome do recurso que o usuário tentou acessar. */
  featureName: string;
  /** Plano mínimo necessário (padrão: Plus). */
  forPlan?: "plus" | "family";
}

/**
 * Aviso exibido quando um usuário do plano Gratuito tenta usar uma
 * funcionalidade exclusiva de um plano pago. Mantém o contexto (é renderizado
 * no próprio local da funcionalidade) e aponta para a mesma tela de escolha
 * de planos, sem duplicar telas.
 */
export function UpgradePrompt({ featureName = "Este recurso", forPlan = "plus" }: UpgradePromptProps) {
  return (
    <Card tone="peach" className="border border-peach/60">
      <div className="flex items-start gap-3">
        <Lock className="h-4 w-4 shrink-0 text-tertiary mt-0.5" />
        <div className="min-w-0">
          <p className="text-[13px] text-deep-purple">
            {featureName} está disponível no plano NUMI Plus (ou superior).
          </p>
          <Link
            href="/planos"
            className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-secondary hover:underline"
          >
            Conhecer os planos<ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
