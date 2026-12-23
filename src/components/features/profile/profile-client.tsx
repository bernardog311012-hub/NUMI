"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  Bell,
  ChevronRight,
  Download,
  EyeOff,
  Flag,
  HelpCircle,
  Loader2,
  Lock,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import {
  exportUserDataAction,
  updateDisplayNameAction,
  updateProfilePreferenceAction,
  type ProfileActionState,
} from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ProfileClientProps {
  initialDisplayName: string;
  initialHabitReminders: boolean;
  initialGoalAlerts: boolean;
  initialHideBalances: boolean;
  isMinor: boolean;
  consentStatus: string;
}

type ActiveModal = null | "edit" | "privacy" | "about";

const initialNameState: ProfileActionState = {};

export function ProfileClient({
  initialDisplayName,
  initialHabitReminders,
  initialGoalAlerts,
  initialHideBalances,
  isMinor,
  consentStatus,
}: ProfileClientProps) {
  const [habitReminders, setHabitReminders] = useState(initialHabitReminders);
  const [goalAlerts, setGoalAlerts] = useState(initialGoalAlerts);
  const [hideBalances, setHideBalances] = useState(initialHideBalances);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [nameInput, setNameInput] = useState(initialDisplayName);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [nameState, nameFormAction, isSavingName] = useActionState(
    updateDisplayNameAction,
    initialNameState
  );

  useEffect(() => {
    if (nameState.success && activeModal === "edit") {
      setActiveModal(null);
    }
  }, [nameState.success, activeModal]);

  const togglePref = (
    field: "pref_habit_reminders" | "pref_goal_alerts" | "hide_balances",
    current: boolean,
    setter: (v: boolean) => void
  ) => {
    const next = !current;
    setter(next);
    startTransition(async () => {
      const res = await updateProfilePreferenceAction(field, next);
      if (res.error) setter(current);
    });
  };

  const handleExport = () => {
    setExportStatus(null);
    startTransition(async () => {
      const res = await exportUserDataAction();
      if (res.error || !res.json) {
        setExportStatus(res.error ?? "Erro ao exportar.");
        return;
      }
      const blob = new Blob([res.json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "meus-dados-numi.json";
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus("Arquivo meus-dados-numi.json baixado com sucesso!");
    });
  };

  const prefs = [
    {
      field: "pref_habit_reminders" as const,
      title: "Lembretes de hábitos",
      desc: "Avisar para registrar gastos do dia",
      icon: Bell,
      iconColor: "text-primary",
      enabled: habitReminders,
      onToggle: () =>
        togglePref("pref_habit_reminders", habitReminders, setHabitReminders),
    },
    {
      field: "pref_goal_alerts" as const,
      title: "Alertas de metas",
      desc: "Celebrar marcos de 50% e 100%",
      icon: Flag,
      iconColor: "text-secondary",
      enabled: goalAlerts,
      onToggle: () => togglePref("pref_goal_alerts", goalAlerts, setGoalAlerts),
    },
    {
      field: "hide_balances" as const,
      title: "Ocultar valores na tela inicial",
      desc: "Mais discrição em público",
      icon: EyeOff,
      iconColor: "text-deep-purple-muted",
      enabled: hideBalances,
      onToggle: () => togglePref("hide_balances", hideBalances, setHideBalances),
    },
  ];

  return (
    <>
      <section aria-label="Preferências e notificações">
        <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">
          Preferências e notificações
        </h2>
        <Card className="divide-y divide-outline-variant/60 p-0">
          {prefs.map((pref) => {
            const Icon = pref.icon;
            return (
              <button
                key={pref.field}
                type="button"
                role="switch"
                aria-checked={pref.enabled}
                onClick={pref.onToggle}
                disabled={isPending}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-low/50 disabled:opacity-70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className={`h-5 w-5 shrink-0 ${pref.iconColor}`} />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-deep-purple">
                      {pref.title}
                    </p>
                    <p className="text-[12px] text-deep-purple-muted">
                      {pref.desc}
                    </p>
                  </div>
                </div>
                <span
                  className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                    pref.enabled ? "bg-primary" : "bg-surface-container"
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      pref.enabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </Card>
      </section>

      <section aria-label="Configurações e privacidade">
        <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">
          Configurações e privacidade
        </h2>
        <Card className="divide-y divide-outline-variant/60 p-0">
          <button
            type="button"
            onClick={() => {
              setNameInput(initialDisplayName);
              setActiveModal("edit");
            }}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left transition-colors hover:bg-surface-low/60"
          >
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-deep-purple-muted" />
              <span className="text-[14px] font-semibold text-deep-purple">
                Editar dados pessoais
              </span>
            </div>
            <ChevronRight className="h-5 w-5 text-deep-purple-muted" />
          </button>

          <button
            type="button"
            onClick={() => {
              setExportStatus(null);
              setActiveModal("privacy");
            }}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left transition-colors hover:bg-surface-low/60"
          >
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-deep-purple-muted" />
              <span className="text-[14px] font-semibold text-deep-purple">
                Privacidade e segurança
              </span>
            </div>
            <ChevronRight className="h-5 w-5 text-deep-purple-muted" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal("about")}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left transition-colors hover:bg-surface-low/60"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="h-5 w-5 text-deep-purple-muted" />
              <span className="text-[14px] font-semibold text-deep-purple">
                Sobre o NUMI
              </span>
            </div>
            <ChevronRight className="h-5 w-5 text-deep-purple-muted" />
          </button>
        </Card>
      </section>

      {activeModal && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-deep-purple/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-modal-in w-full max-w-md rounded-t-[28px] border border-outline-variant bg-surface-card p-6 shadow-xl sm:rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-[20px] font-bold text-deep-purple">
                {activeModal === "edit" && "Editar dados pessoais"}
                {activeModal === "privacy" && "Privacidade e segurança"}
                {activeModal === "about" && "Sobre o NUMI"}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fechar"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface-low text-deep-purple-muted hover:text-deep-purple"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeModal === "edit" && (
              <form action={nameFormAction} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-name"
                    className="block text-[13px] font-semibold text-deep-purple"
                  >
                    Como podemos te chamar?
                  </label>
                  <Input
                    id="profile-name"
                    name="displayName"
                    type="text"
                    maxLength={60}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                {nameState.error && (
                  <p className="text-[13px] font-medium text-error">
                    {nameState.error}
                  </p>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={isSavingName}
                >
                  {isSavingName ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar nome"
                  )}
                </Button>
              </form>
            )}

            {activeModal === "privacy" && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-mint-soft p-4 text-[13px] leading-relaxed text-on-primary-container">
                  <div className="mb-1.5 flex items-center gap-2 font-bold">
                    <ShieldCheck className="h-4 w-4" />
                    Proteção LGPD (Art. 14)
                  </div>
                  <p>
                    Seus dados são privados, protegidos por Row Level Security e
                    nunca compartilhados para anúncios. A NUMI não pede CPF,
                    cartão ou senha de banco.
                  </p>
                  {isMinor && (
                    <p className="mt-2 font-semibold">
                      Status do responsável:{" "}
                      {consentStatus === "declared"
                        ? "Autorização declarada"
                        : "Pendente"}
                    </p>
                  )}
                </div>

                <Button
                  variant="soft-lavender"
                  size="lg"
                  className="w-full"
                  onClick={handleExport}
                  disabled={isPending}
                >
                  <Download className="h-4 w-4" />
                  Baixar meus dados (JSON)
                </Button>

                {exportStatus && (
                  <p className="text-center text-[12px] font-medium text-primary">
                    {exportStatus}
                  </p>
                )}
              </div>
            )}

            {activeModal === "about" && (
              <div className="space-y-3 text-[14px] leading-relaxed text-deep-purple-muted">
                <p className="font-semibold text-deep-purple">
                  NUMI — Aprenda. Organize. Evolua.
                </p>
                <p>
                  Plataforma educativa de evolução financeira pessoal feita para
                  jovens de 12 a 21 anos.
                </p>
                <p>
                  A NUMI não é um banco digital, não custodiará seu dinheiro e
                  tem foco total em hábitos saudáveis, metas e educação
                  financeira prática.
                </p>
                <p className="pt-2 text-[12px]">Versão MVP 0.1</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
