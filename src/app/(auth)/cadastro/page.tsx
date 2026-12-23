import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Card } from "@/components/ui/card";
import { SignUpForm } from "@/components/features/auth/signup-form";

export default function CadastroPage() {
  return (
    <div className="space-y-5">
      <Link
        href="/boas-vindas"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-deep-purple-muted hover:text-deep-purple"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </Link>

      <div className="flex items-center gap-3">
        <NumiMascot badge size="md" mood="wink" />
        <div>
          <h1 className="font-display text-[24px] font-bold text-deep-purple">
            Comece sua jornada
          </h1>
          <p className="text-[13px] text-deep-purple-muted">
            Crie sua conta gratuita na NUMI
          </p>
        </div>
      </div>

      <Card>
        <SignUpForm />
      </Card>
    </div>
  );
}
