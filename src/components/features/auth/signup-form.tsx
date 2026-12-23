"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};
const CURRENT_YEAR = new Date().getFullYear();

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    initialState
  );
  const [birthYear, setBirthYear] = useState<string>("");

  const parsedYear = Number(birthYear);
  const showMinorConsent =
    birthYear.length === 4 &&
    !Number.isNaN(parsedYear) &&
    CURRENT_YEAR - parsedYear < 18 &&
    CURRENT_YEAR - parsedYear >= 12;

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="displayName"
          className="block text-[13px] font-semibold text-deep-purple"
        >
          Como podemos te chamar?
        </label>
        <Input
          id="displayName"
          name="displayName"
          type="text"
          autoComplete="given-name"
          placeholder="Seu primeiro nome ou apelido"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="birthYear"
            className="block text-[13px] font-semibold text-deep-purple"
          >
            Ano de nascimento
          </label>
          <Input
            id="birthYear"
            name="birthYear"
            type="number"
            inputMode="numeric"
            min={CURRENT_YEAR - 22}
            max={CURRENT_YEAR - 12}
            placeholder="Ex.: 2010"
            value={birthYear}
            onChange={(e) => setBirthYear(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-[13px] font-semibold text-deep-purple"
          >
            Senha
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
            minLength={6}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="email"
          className="block text-[13px] font-semibold text-deep-purple"
        >
          E-mail
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          required
        />
      </div>

      {showMinorConsent && (
        <div className="rounded-2xl border border-lavender bg-lavender-soft/80 p-3.5">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-secondary">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Proteção para menores de 18 anos (LGPD)
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[12px] leading-snug text-deep-purple">
            <input
              type="checkbox"
              name="parentalConsent"
              className="mt-0.5 h-4 w-4 rounded border-outline accent-primary"
              required
            />
            <span>
              Confirmo que meus pais ou responsáveis estão cientes e autorizam
              meu uso da NUMI para organização e educação financeira.
            </span>
          </label>
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-2.5 text-[12px] leading-snug text-deep-purple-muted">
        <input
          type="checkbox"
          name="acceptedPrivacy"
          className="mt-0.5 h-4 w-4 rounded border-outline accent-primary"
          required
        />
        <span>
          Li e concordo com a coleta mínima de dados apenas para minha jornada
          educativa na NUMI. Não há dados bancários nem anúncios.
        </span>
      </label>

      {state.error && (
        <div
          role="alert"
          className="rounded-2xl border border-error/25 bg-error-container/70 px-4 py-3 text-[13px] font-medium text-on-error-container"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="rounded-2xl border border-mint bg-mint-soft px-4 py-3 text-[13px] font-medium text-primary"
        >
          {state.success}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Criando conta...
          </>
        ) : (
          "Criar minha conta"
        )}
      </Button>

      <p className="text-center text-[13px] text-deep-purple-muted">
        Já tem uma conta?{" "}
        <Link
          href="/entrar"
          className="font-semibold text-secondary hover:underline"
        >
          Entrar
        </Link>
      </p>
    </form>
  );
}
