"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  createTransactionAction,
  type TransactionActionState,
} from "@/actions/transactions";
import type { CategoryRecord } from "@/lib/domain/finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TransactionModalProps {
  open: boolean;
  initialType: "income" | "expense";
  categories: CategoryRecord[];
  defaultDate: string;
  onClose: () => void;
}

const initialState: TransactionActionState = {};

export function TransactionModal({
  open,
  initialType,
  categories,
  defaultDate,
  onClose,
}: TransactionModalProps) {
  const [type, setType] = useState<"income" | "expense">(initialType);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [occurredOn, setOccurredOn] = useState(defaultDate);

  const filteredCategories = categories.filter((c) => c.type === type);
  const [categoryId, setCategoryId] = useState<string>(
    filteredCategories[0]?.id ?? ""
  );
  const selectedCategoryId = filteredCategories.some((c) => c.id === categoryId)
    ? categoryId
    : filteredCategories[0]?.id ?? "";

  const [state, formAction, isPending] = useActionState(
    createTransactionAction,
    initialState
  );

  useEffect(() => {
    setType(initialType);
  }, [initialType, open]);

  const changeType = (nextType: "income" | "expense") => {
    if (nextType === type) return;
    setType(nextType);
    setCategoryId(categories.find((c) => c.type === nextType)?.id ?? "");
  };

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
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-t-[28px] border border-outline-variant bg-surface-card p-6 shadow-xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="tx-modal-title"
            className="font-display text-[20px] font-bold text-deep-purple"
          >
            {type === "income" ? "Nova entrada" : "Nova despesa"}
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

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-full bg-surface-low p-1">
          <button
            type="button"
            onClick={() => changeType("income")}
            className={`cursor-pointer rounded-full py-2 text-[13px] font-semibold transition-colors ${
              type === "income"
                ? "bg-primary text-on-primary"
                : "text-deep-purple-muted hover:text-deep-purple"
            }`}
          >
            Entrada
          </button>
          <button
            type="button"
            onClick={() => changeType("expense")}
            className={`cursor-pointer rounded-full py-2 text-[13px] font-semibold transition-colors ${
              type === "expense"
                ? "bg-tertiary text-on-tertiary"
                : "text-deep-purple-muted hover:text-deep-purple"
            }`}
          >
            Despesa
          </button>
        </div>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="type" value={type} />

          <div className="space-y-1.5">
            <label
              htmlFor="tx-amount"
              className="block text-[13px] font-semibold text-deep-purple"
            >
              Valor (R$)
            </label>
            <Input
              id="tx-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              placeholder="Ex.: 35,50"
              className="font-display text-[18px] font-bold tabular-nums"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tx-description"
              className="block text-[13px] font-semibold text-deep-purple"
            >
              Descrição
            </label>
            <Input
              id="tx-description"
              name="description"
              type="text"
              placeholder={
                type === "income"
                  ? "Ex.: Mesada, freela..."
                  : "Ex.: Lanche, cinema..."
              }
              maxLength={80}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="tx-category"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Categoria
              </label>
              <select
                id="tx-category"
                name="categoryId"
                required
                value={selectedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-11 w-full rounded-2xl border border-outline-variant bg-surface-card px-3.5 text-[14px] text-deep-purple focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tx-date"
                className="block text-[13px] font-semibold text-deep-purple"
              >
                Data
              </label>
              <Input
                id="tx-date"
                name="occurredOn"
                type="date"
                value={occurredOn}
                onChange={(e) => setOccurredOn(e.target.value)}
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
            variant={type === "income" ? "primary" : "secondary"}
            size="lg"
            className="w-full"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : type === "income" ? (
              "Salvar entrada"
            ) : (
              "Salvar despesa"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
