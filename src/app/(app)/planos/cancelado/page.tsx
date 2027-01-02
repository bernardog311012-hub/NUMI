import { AppHeader } from "@/components/layout/app-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CanceladoPage() {
  return (
    <div className="animate-page-in min-h-dvh bg-background">
      <AppHeader title="Pagamento" subtitle="Checkout cancelado" />
      <main className="main-bottom-pad mx-auto w-full max-w-3xl px-5 pt-5 lg:px-8 lg:pt-10 pb-16">
        <Card className="text-center py-10">
          <AlertCircle className="h-8 w-8 mx-auto text-deep-purple-muted mb-4" />
          <h2 className="font-display text-[20px] font-bold text-deep-purple mb-2">
            Checkout cancelado
          </h2>
          <p className="text-[14px] text-deep-purple-muted mb-6">
            Você cancelou o processo de assinatura. Nenhum valor foi cobrado e seu
            plano continua inalterado (plano Gratuito, se aplicável).
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/planos"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5"
            >
              <ArrowLeft className="h-4 w-4" /> Tentar novamente
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-card px-5 py-3 text-[14px] font-semibold text-deep-purple transition-transform hover:bg-surface-low active:scale-[0.97] sm:px-6 sm:py-3.5"
            >
              Ir para o início
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
