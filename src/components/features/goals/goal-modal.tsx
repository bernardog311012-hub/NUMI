"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { createGoalAction, type GoalActionState } from "@/actions/goals";
import {
  GOAL_COLOR_OPTIONS,
  GOAL_VISUAL_OPTIONS,
} from "@/lib/domain/goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoalIcon } from "./goal-visual";

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  hasExistingGoals: boolean;
}

const initialState: GoalActionState = {};

export function GoalModal({
  open,
  onClose,
  hasExistingGoals,
}: GoalModalProps) {
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [visualKey, setVisualKey] = useState<string>("laptop");
  const [colorToken, setColorToken] = useState<string>("mint");
  const [isFeatured, setIsFeatured] = useState(!hasExistingGoals);

  const [state, formAction, isPending] = useActionState(
    createGoalAction,
    initialState
  );

  useEffect(() => {
    if (state.success && open) {
      onClose();
    }
  }, [state.success, open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-deep-purple/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] border border-outline-variant bg-surface-card p-6 shadow-xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="goal-modal-title"
            className="font-display text-[20px] font-bold text-deep-purple"
          >
            Nova meta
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

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="visualKey" value={visualKey} />
          <input type="hidden" name="colorToken" value={colorToken} />
          <input
            type="hidden"
            name="isFeatured"
            value={isFeatured ? "on" : ""}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="goal-title"
              className="block text-[13px] font-semibold text-deep-purple"
            >
              Nome da meta
            </label>
            <Input
              id="goal-title"
              name="title"
              type="text"
              placeholder="Ex.: Notebook para estudos"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="goal-target"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Valor alvo (R$)
              </label>
              <Input
                id="goal-target"
                name="targetAmount"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 2.500,00"
                className="font-display font-bold tabular-nums"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="goal-deadline"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Prazo (opcional)
              </label>
              <Input
                id="goal-deadline"
                name="deadlineDate"
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-deep-purple">
              Ícone
            </span>
            <div className="grid grid-cols-4 gap-2">
              {GOAL_VISUAL_OPTIONS.map((opt) => {
                const active = visualKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setVisualKey(opt.key)}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border p-2.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? "border-primary bg-mint-soft text-primary"
                        : "border-outline-variant bg-surface-card text-deep-purple-muted hover:text-deep-purple"
                    }`}
                  >
                    <GoalIcon name={opt.key} className="h-5 w-5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[13px] font-semibold text-deep-purple">
              Cor de destaque
            </span>
            <div className="flex items-center gap-2.5">
              {GOAL_COLOR_OPTIONS.map((opt) => {
                const active = colorToken === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setColorToken(opt.key)}
                    aria-label={opt.label}
                    className={`h-9 w-9 cursor-pointer rounded-full ${opt.swatch} transition-transform ${
                      active
                        ? "scale-110 ring-2 ring-deep-purple ring-offset-2"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-deep-purple">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-outline accent-primary"
            />
            <span>Definir como meta principal (aparece no Início)</span>
          </label>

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
                Criando...
              </>
            ) : (
              "Criar meta"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
