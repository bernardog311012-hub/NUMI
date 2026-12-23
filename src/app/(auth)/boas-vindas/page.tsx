import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";

const PILLARS = [
  {
    icon: TrendingUp,
    title: "Controle seus gastos",
    desc: "Registre entradas e saídas de forma simples",
    bg: "bg-mint-soft text-primary",
  },
  {
    icon: Target,
    title: "Alcance suas metas",
    desc: "Acompanhe reservas para o que importa",
    bg: "bg-lavender-soft text-secondary",
  },
  {
    icon: GraduationCap,
    title: "Aprenda e evolua",
    desc: "Trilhas rápidas, desafios e conquistas",
    bg: "bg-yellow-soft text-[#8A5A00]",
  },
];

export default function BoasVindasPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <NumiMascot badge size="lg" className="h-24 w-24 shadow-card" />
        <h1 className="font-display mt-4 text-[34px] font-bold tracking-tight text-deep-purple leading-none">
          NUMI
        </h1>
        <p className="mt-2 text-[15px] font-medium text-deep-purple-muted">
          Aprenda. Organize. Evolua.
        </p>
        <Chip tone="mint" className="mt-3">
          <ShieldCheck className="h-3.5 w-3.5" />
          100% educativo • Não é banco
        </Chip>
      </div>

      <Card className="space-y-4">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.bg}`}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>
              <div>
                <p className="font-display text-[15px] font-bold text-deep-purple">
                  {item.title}
                </p>
                <p className="text-[12px] text-deep-purple-muted">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </Card>

      <div className="space-y-3">
        <Link
          href="/cadastro"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-on-primary transition-transform duration-120 hover:bg-[#005a43] active:scale-[0.98]"
        >
          Criar minha conta
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/entrar"
          className="inline-flex h-12 w-full items-center justify-center rounded-full border border-outline-variant bg-surface-card px-6 text-[15px] font-semibold text-deep-purple shadow-card transition-colors hover:bg-surface-low"
        >
          Já tenho uma conta
        </Link>
      </div>

      <p className="text-center text-[12px] leading-relaxed text-deep-purple-muted">
        Feito para jovens de 12 a 21 anos. Não pedimos dados bancários nem
        custodiamos dinheiro.
      </p>
    </div>
  );
}
