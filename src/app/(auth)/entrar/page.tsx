import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Card } from "@/components/ui/card";
import { LoginForm } from "@/components/features/auth/login-form";

export default function EntrarPage() {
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
        <NumiMascot badge size="md" />
        <div>
          <h1 className="font-display text-[24px] font-bold text-deep-purple">
            Que bom te ver!
          </h1>
          <p className="text-[13px] text-deep-purple-muted">
            Entre para continuar sua evolução
          </p>
        </div>
      </div>

      <Card>
        <LoginForm />
      </Card>
    </div>
  );
}
