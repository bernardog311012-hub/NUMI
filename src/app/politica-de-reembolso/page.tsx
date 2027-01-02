import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Clock, HelpCircle, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Política de Reembolso",
  description:
    "Política de reembolso e cancelamento de assinaturas do NUMI. Conheça seus direitos, incluindo o direito de arrependimento de 7 dias previsto no artigo 49 do Código de Defesa do Consumidor.",
};

function Field({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block px-1.5 py-0.5 rounded-md bg-mint-soft text-primary font-semibold border border-mint/40">
      {children}
    </span>
  );
}

export default function PoliticaDeReembolsoPage() {
  return (
    <div className="min-h-dvh bg-background">
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-16 lg:px-8 lg:pt-10 lg:pb-20">
        <div className="space-y-8 animate-page-in">
          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-center gap-2.5 mb-3">
              <HelpCircle className="h-6 w-6 text-primary" />
              <h1 className="font-display text-[28px] font-bold tracking-tight text-deep-purple lg:text-[32px]">
                Política de Reembolso
              </h1>
            </div>
            <p className="text-[15px] text-deep-purple-muted leading-relaxed lg:text-[16px]">
              Esta política explica como funcionam reembolsos e cancelamentos de assinaturas digitais no NUMI. Ela
              vale para todos os usuários que adquirem planos ou assinaturas pagas pelo aplicativo e deve ser lida
              junto com os Termos de Uso e a Política de Privacidade.
            </p>
            <p className="mt-2 text-[14px] text-deep-purple-muted leading-relaxed">
              Segue o Código de Defesa do Consumidor (Lei nº 8.078/1990), incluindo o direito de arrependimento do
              artigo 49, e não contém cláusulas que retirem ou limitem direitos garantidos por lei.
            </p>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <AlertCircle className="h-6 w-6 flex-shrink-0 text-deep-purple mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">Última atualização</h2>
                <p className="text-[14px] text-deep-purple-muted leading-relaxed">
                  02 de janeiro de 2027.
                </p>
              </div>
            </div>
            <h2 className="font-display text-[18px] font-bold text-deep-purple mb-4">1. Quem somos</h2>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              A NUMI é operada por{" "}
              <Field>Daiane Vicente Goessling</Field>, pessoa física, CPF{" "}
              <Field>005.298.510-59</Field>, com endereço em{" "}
              <Field>Rua Zeferino Dias, 131, Porto Alegre, RS, CEP 91130-480</Field>.
              Idealizada por Bernardo Goessling Ferreira.
            </p>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed">
              Canal de contato: <Field>contatosuportenumi@gmail.com</Field>.
            </p>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <RefreshCw className="h-6 w-6 flex-shrink-0 text-primary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  2. Direito de arrependimento de 7 dias
                </h2>
                <p className="text-[14px] text-deep-purple-muted leading-relaxed">
                  Conforme o artigo 49 do Código de Defesa do Consumidor.
                </p>
              </div>
            </div>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              Se você contratou uma assinatura paga por meios eletrônicos (aplicativo ou site), pode desistir da
              compra em até <strong>7 dias</strong> contados da contratação ou do recebimento do serviço, sem custo e
              sem precisar justificar o motivo. O reembolso será <strong>integral (100% do valor pago)</strong>.
            </p>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed">
              Para exercer o arrependimento, siga o procedimento da seção 4. O direito de arrependimento não pode ser
              excluído ou limitado pela NUMI.
            </p>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <Mail className="h-6 w-6 flex-shrink-0 text-secondary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  3. Condições para solicitar reembolso
                </h2>
              </div>
            </div>
            <h3 className="font-display text-[15px] font-bold text-deep-purple mb-2">Você pode solicitar reembolso quando:</h3>
            <ul className="list-disc list-inside space-y-2 text-[14px] text-deep-purple-muted leading-relaxed mb-5">
              <li>estiver dentro do prazo de <strong>7 dias de arrependimento</strong> (reembolso integral);</li>
              <li>houver <strong>cobrança indevida ou duplicada</strong> (veja a seção 8);</li>
              <li>o serviço contratado <strong>não for entregue por erro ou falha da NUMI</strong>.</li>
            </ul>
            <h3 className="font-display text-[15px] font-bold text-deep-purple mb-2">O reembolso pode não ser aplicável quando:</h3>
            <ul className="list-disc list-inside space-y-2 text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              <li>mais de 7 dias se passaram desde a contratação e não há cobrança indevida nem falha da NUMI;</li>
              <li>a assinatura já foi utilizada após o prazo de arrependimento — neste caso, o cancelamento interrompe
                cobranças futuras, mas <strong>não gera reembolso automático de períodos já pagos e utilizados</strong>;</li>
              <li>a solicitação não puder ser comprovada com os dados da conta e da cobrança.</li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <Clock className="h-6 w-6 flex-shrink-0 text-deep-purple mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  4. Procedimento para solicitar reembolso
                </h2>
              </div>
            </div>
            <ol className="list-decimal list-inside space-y-3 text-[14px] text-deep-purple-muted leading-relaxed">
              <li>
                Envie um e-mail para <Field>contatosuportenumi@gmail.com</Field> com o assunto
                <strong>"Solicitação de reembolso — NUMI"</strong>.
              </li>
              <li>
                Informe: <strong>nome completo</strong>, <strong>e-mail cadastrado no NUMI</strong>,
                <strong>plano ou assinatura</strong>, <strong>data da cobrança</strong> e o <strong>motivo</strong> da
                solicitação.
              </li>
              <li>
                A NUMI analisará a solicitação em até <strong>2 dias úteis</strong> e poderá pedir informações
                adicionais por e-mail.
              </li>
              <li>
                Se aprovada, o estorno será feito pela <strong>mesma forma de pagamento usada na compra</strong>,
                e você receberá a confirmação por e-mail.
              </li>
            </ol>
            <p className="mt-4 text-[14px] text-deep-purple-muted leading-relaxed">
              Não há taxa ou custo para solicitar reembolso.
            </p>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <AlertCircle className="h-6 w-6 flex-shrink-0 text-tertiary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  5. Cancelamento de assinaturas
                </h2>
              </div>
            </div>
            <ul className="list-disc list-inside space-y-2 text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              <li>Você pode cancelar a assinatura <strong>a qualquer momento</strong>, pelo aplicativo (caminho:
                Perfil › Assinatura) ou pelo e-mail <Field>contatosuportenumi@gmail.com</Field>.</li>
              <li>O cancelamento entra em vigor a partir do <strong>próximo ciclo de cobrança</strong>; você continua
                com acesso aos recursos pagos até o final do período já pago.</li>
              <li><strong>Não há multa por cancelamento</strong>.</li>
              <li>Cancelar a assinatura <strong>não exclui sua conta</strong> no NUMI.</li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <RefreshCw className="h-6 w-6 flex-shrink-0 text-deep-purple mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  6. Diferença entre cancelamento e reembolso
                </h2>
              </div>
            </div>
            <div className="overflow-x-auto border border-outline-variant rounded-xl sm:overflow-visible">
              <table className="w-full text-left text-[13px] sm:text-[14px] border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/60">
                    <th className="pb-3 text-left font-semibold text-deep-purple">Cancelamento</th>
                    <th className="pb-3 text-left font-semibold text-deep-purple">Reembolso</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-outline-variant/60">
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      Interrompe as cobranças futuras da assinatura.
                    </td>
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      Devolve o valor de uma cobrança já feita.
                    </td>
                  </tr>
                  <tr className="border-b border-outline-variant/60">
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      Use quando não quiser mais a assinatura no futuro.
                    </td>
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      Use quando houver direito à devolução (arrependimento de 7 dias, cobrança indevida ou falha do
                      serviço).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      O acesso continua até o fim do período já pago.
                    </td>
                    <td className="py-3 text-deep-purple-muted leading-relaxed">
                      O estorno aparece na fatura/cartão conforme o prazo da seção 7.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <Clock className="h-6 w-6 flex-shrink-0 text-primary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  7. Prazo de processamento e devolução dos valores
                </h2>
              </div>
            </div>
            <ul className="list-disc list-inside space-y-2 text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              <li>
                <strong>Análise da solicitação:</strong> até 2 dias úteis.
              </li>
              <li>
                <strong>Processamento do reembolso:</strong> após a aprovação, o estorno é solicitado imediatamente. O
                prazo para o valor aparecer na sua fatura pode chegar a 14 dias, dependendo da operadora do cartão ou
                da instituição financeira, e não restringe direitos legais do consumidor.
              </li>
              <li>
                Acompanhe sua solicitação pelo e-mail <Field>contatosuportenumi@gmail.com</Field>.
              </li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <AlertCircle className="h-6 w-6 flex-shrink-0 text-tertiary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  8. Cobranças indevidas e duplicadas
                </h2>
              </div>
            </div>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed mb-4">
              Se você identificar uma cobrança indevida, duplicada ou em valor diferente do contratado, entre em
              contato pelo e-mail <Field>contatosuportenumi@gmail.com</Field> informando o valor, a data e, se possível,
              o comprovante da cobrança.
            </p>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed">
              Confirmado o erro, a NUMI fará o <strong>reembolso integral do valor indevido</strong> ou creditará o
              valor em sua conta, conforme sua preferência.
            </p>
          </section>

          <section className="rounded-[24px] border border-outline-variant bg-surface-card p-6 sm:p-10 shadow-card">
            <div className="flex items-start gap-3 mb-5">
              <Mail className="h-6 w-6 flex-shrink-0 text-secondary mt-0.5" />
              <div>
                <h2 className="font-display text-[20px] font-bold text-deep-purple">
                  9. Canal de atendimento ao consumidor
                </h2>
              </div>
            </div>
            <ul className="list-disc list-inside space-y-2 text-[14px] text-deep-purple-muted leading-relaxed mb-5">
              <li>E-mail: <Field>contatosuportenumi@gmail.com</Field></li>
              <li>Endereço: Rua Zeferino Dias, 131, Porto Alegre, RS, CEP 91130-480</li>
              <li>Previsão de resposta: 2 dias úteis.</li>
            </ul>
            <p className="text-[14px] text-deep-purple-muted leading-relaxed">
              Se o problema não for resolvido diretamente com a NUMI, você pode procurar os canais de defesa do
              consumidor, como o <strong>consumidor.gov.br</strong>, o <strong>Procon do seu estado</strong> ou o
              <strong>Juizado Especial Cível</strong>.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
              <Link
                href="mailto:contatosuportenumi@gmail.com"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.97] sm:px-6 sm:py-3.5"
              >
                <Mail className="h-5 w-5" strokeWidth={1.8} />
                Enviar solicitação por e-mail
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
