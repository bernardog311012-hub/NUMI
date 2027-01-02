import type Stripe from "stripe";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { getCurrentUser, getServerSupabase } from "@/lib/supabase/auth-cache";
import { getStripe } from "@/lib/stripe/server";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default async function SucessoPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let user: { id: string } | null = null;
  let supabase: Awaited<ReturnType<typeof getServerSupabase>> | null = null;

  try {
    supabase = await getServerSupabase();
    const { data } = await (supabase as any)?.auth.getUser?.();
    user = data?.user ?? null;
    if (!user) {
      redirect("/boas-vindas");
    }
  } catch {
    redirect("/boas-vindas");
  }

  // Se não há session_id, não há o que validar.
  if (!session_id) {
    return (
      <div className="animate-page-in min-h-dvh bg-background">
        <AppHeader title="Pagamento" subtitle="Confirmação de assinatura" />
        <main className="main-bottom-pad mx-auto w-full max-w-3xl px-5 pt-5 lg:px-8 lg:pt-10 pb-16">
          <Card className="text-center py-10">
            <AlertCircle className="h-8 w-8 mx-auto text-tertiary mb-4" />
            <h2 className="font-display text-[20px] font-bold text-deep-purple mb-2">
              Sessão não identificada
            </h2>
            <p className="text-[14px] text-deep-purple-muted">
              Não foi possível identificar a sessão de pagamento. Se você acabou de
              completar o checkout, aguarde alguns instantes e tente novamente.
            </p>
            <div className="mt-6">
              <Link
                href="/planos"
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5 text-center"
              >
                Voltar para os planos
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  // Valida a sessão no Stripe para confirmar o pagamento.
  const stripe = getStripe();
  let session: Stripe.Checkout.Session | null = null;
  let error: string | null = null;

  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["subscription", "customer"],
    });
  } catch (err) {
    console.error("Erro ao recuperar sessão do Stripe:", err);
    error = "Não foi possível validar o pagamento no momento.";
  }

  const isPaid = session?.payment_status === "paid";
  const plan = (session?.metadata?.plan as string) ?? null;

  return (
    <div className="animate-page-in min-h-dvh bg-background">
      <AppHeader title="Pagamento" subtitle="Confirmação de assinatura" />
      <main className="main-bottom-pad mx-auto w-full max-w-3xl px-5 pt-5 lg:px-8 lg:pt-10 pb-16">
        {error || !session ? (
          <Card className="text-center py-10">
            <AlertCircle className="h-8 w-8 mx-auto text-tertiary mb-4" />
            <h2 className="font-display text-[20px] font-bold text-deep-purple mb-2">
              Não foi possível validar o pagamento
            </h2>
            {error && <p className="text-[14px] text-deep-purple-muted">{error}</p>}
            <div className="mt-6">
              <Link
                href="/planos"
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5 text-center"
              >
                Voltar para os planos
              </Link>
            </div>
          </Card>
        ) : isPaid ? (
          <Card className="text-center py-10">
            <CheckCircle2 className="h-8 w-8 mx-auto text-primary mb-4" />
            <h2 className="font-display text-[20px] font-bold text-deep-purple mb-2">
              Assinatura ativada com sucesso!
            </h2>
            <p className="text-[14px] text-deep-purple-muted mb-6">
              Seu plano {plan} está ativo. O valor será cobrado pela mesma forma de
              pagamento usada no Stripe. Você já pode aproveitar todos os benefícios
              da NUMI.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5 text-center"
              >
                Ir para o início
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="text-center py-10">
            <Loader2 className="h-8 w-8 mx-auto text-deep-purple-muted animate-spin mb-4" />
            <h2 className="font-display text-[20px] font-bold text-deep-purple mb-2">
              Processando pagamento…
            </h2>
            <p className="text-[14px] text-deep-purple-muted">
              Seu pagamento está sendo confirmado. Aguarde enquanto atualizamos sua
              assinatura.
            </p>
            <div className="mt-6">
              <Link
                href="/planos"
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5 text-center"
              >
                Voltar para os planos
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
