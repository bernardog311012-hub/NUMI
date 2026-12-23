"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  addGoalContributionAction,
  type GoalActionState,
} from "@/actions/goals";
import type { GoalWithProgress } from "@/lib/domain/goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ContributionModalProps {
  goal: GoalWithProgress | null;
  defaultDate: string;
  onClose: () => void;
}

const initialState: GoalActionState = {};

export function ContributionModal({
  goal,
  defaultDate,
  onClose,
}: ContributionModalProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [contributedOn, setContributedOn] = useState(defaultDate);

  const [state, formAction, isPending] = useActionState(
    addGoalContributionAction,
    initialState
  );

  useEffect(() => {
    if (state.success && goal) {
      onClose();
    }
  }, [state.success, goal, onClose]);

  if (!goal) return null;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-deep-purple/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contrib-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-t-[28px] border border-outline-variant bg-surface-card p-6 shadow-xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between">
          <h2
            id="contrib-modal-title"
            className="font-display text-[20px] font-bold text-deep-purple"
          >
            Adicionar contribuição
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface-low text-deep-purple-muted hover:text-deep-purple"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-[13px] text-deep-purple-muted">
          Meta:{" "}
          <span className="font-semibold text-deep-purple">{goal.title}</span>
          {" • "}Registro de reserva separado do saldo diário.
        </p>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="goalId" value={goal.id} />

          <div className="space-y-1.5">
            <label
              htmlFor="contrib-amount"
              className="block text-[13px] font-semibold text-deep-purple"
            >
              Quanto você guardou? (R$)
            </label>
            <Input
              id="contrib-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 50,00"
              className="font-display text-[18px] font-bold tabular-nums"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="contrib-note"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Observação (opcional)
              </label>
              <Input
                id="contrib-note"
                name="note"
                type="text"
                placeholder="Ex.: Parte da mesada"
                maxLength={80}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contrib-date"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Data
              </label>
              <Input
                id="contrib-date"
                name="contributedOn"
                type="date"
                value={contributedOn}
                onChange={(e) => setContributedOn(e.target.value)}
                required
              />
            </div>
          </div>

          {state.error && (
            <div
              role="alert"
              className="rounded-2xl border border-error/25 bg-error-container/70 px-4 py-2.5 text-[13px] font-medium text-on-error-container"
            >
              {state.error}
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
                Salvando...
              </>
            ) : (
              "Salvar contribuição"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
