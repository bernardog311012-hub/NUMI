"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MinusCircle, PlusCircle, Trash2 } from "lucide-react";
import { deleteTransactionAction } from "@/actions/transactions";
import {
  formatShortDatePT,
  type CategoryBreakdownItem,
  type CategoryRecord,
  type PeriodKey,
  type TransactionRecord,
} from "@/lib/domain/finance";
import { formatBRL } from "@/lib/utils";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { CategoryIcon, getCategoryToneClasses } from "./category-icon";

const TransactionModal = dynamic(() =>
  import("./transaction-modal").then((module) => module.TransactionModal)
);

interface MoneyClientProps {
  period: PeriodKey;
  periodLabel: string;
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
  totalBalanceCents: number;
  breakdown: CategoryBreakdownItem[];
  transactions: TransactionRecord[];
  categories: CategoryRecord[];
  todayISO: string;
}

const PERIOD_OPTIONS: { key: PeriodKey; label: string }[] = [
  { key: "este_mes", label: "Este mês" },
  { key: "7_dias", label: "7 dias" },
  { key: "mes_passado", label: "Mês passado" },
];

export function MoneyClient({
  period,
  periodLabel,
  incomeCents,
  expenseCents,
  totalBalanceCents,
  breakdown,
  transactions,
  categories,
  todayISO,
}: MoneyClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"income" | "expense">("income");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const openModal = (type: "income" | "expense") => {
    setModalType(type);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    startTransition(async () => {
      await deleteTransactionAction(id);
      setDeletingId(null);
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-deep-purple-muted">
                Saldo disponível
              </p>
              <p className="font-display mt-1 text-[32px] font-bold tracking-tight text-deep-purple tabular-nums whitespace-nowrap">
                {formatBRL(totalBalanceCents)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[12px] font-medium text-deep-purple-muted">
                {periodLabel}
              </p>
              <p className="mt-1 text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
                +{formatBRL(incomeCents)} entradas
              </p>
              <p className="text-[13px] font-semibold text-tertiary tabular-nums whitespace-nowrap">
                -{formatBRL(expenseCents)} saídas
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => openModal("income")}
            >
              <PlusCircle className="h-[18px] w-[18px]" />
              Nova entrada
            </Button>
            <Button
              variant="soft-peach"
              size="lg"
              className="w-full"
              onClick={() => openModal("expense")}
            >
              <MinusCircle className="h-[18px] w-[18px]" />
              Nova despesa
            </Button>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <h2 className="font-display text-[18px] font-bold text-deep-purple">
            Onde você gastou
          </h2>
          {breakdown.length === 0 ? (
            <p className="mt-4 text-[13px] text-deep-purple-muted">
              Registre uma despesa para acompanhar suas categorias aqui.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {breakdown.map((item) => (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-medium text-deep-purple">
                      {item.name}
                    </span>
                    <span className="font-semibold text-deep-purple tabular-nums whitespace-nowrap">
                      {formatBRL(item.cents)} ({item.percent}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={item.percent}
                    tone={item.colorToken}
                    size="sm"
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {PERIOD_OPTIONS.map((opt) => {
          const isActive = period === opt.key;
          return (
            <Link
              key={opt.key}
              href={`/dinheiro?periodo=${opt.key}`}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                isActive
                  ? "bg-deep-purple text-cream"
                  : "border border-outline-variant bg-surface-card text-deep-purple-muted hover:text-deep-purple"
              }`}
            >
              {opt.label}
            </Link>
          );
        })}
      </div>

      <section aria-label="Movimentações">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[18px] font-bold text-deep-purple">
            Movimentações
          </h2>
          <span className="text-[13px] font-medium text-deep-purple-muted">
            {periodLabel}
          </span>
        </div>

        {transactions.length === 0 ? (
          <Card className="flex flex-col items-center py-10 text-center">
            <NumiMascot badge size="lg" mood="wink" />
            <h3 className="font-display mt-4 text-[17px] font-bold text-deep-purple">
              Nenhuma movimentação ainda
            </h3>
            <p className="mt-1 max-w-xs text-[13px] text-deep-purple-muted">
              Que tal registrar sua primeira entrada ou despesa para começar a
              organizar seu dinheiro?
            </p>
            <Button
              variant="primary"
              size="md"
              className="mt-5"
              onClick={() => openModal("income")}
            >
              <PlusCircle className="h-4 w-4" />
              Registrar primeira entrada
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => {
              const isIncome = tx.type === "income";
              const signedCents = isIncome
                ? Number(tx.amount_cents)
                : -Number(tx.amount_cents);
              const catName = tx.categories?.name ?? (isIncome ? "Entrada" : "Despesa");
              const toneClass = getCategoryToneClasses(
                tx.categories?.color_token,
                tx.type
              );

              return (
                <Card
                  key={tx.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${toneClass}`}
                    >
                      <CategoryIcon name={tx.categories?.icon_name} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-deep-purple">
                        {tx.description}
                      </p>
                      <p className="truncate text-[12px] text-deep-purple-muted">
                        {catName} • {formatShortDatePT(tx.occurred_on)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <p
                      className={`font-display text-[15px] font-bold tabular-nums whitespace-nowrap ${
                        isIncome ? "text-primary" : "text-tertiary"
                      }`}
                    >
                      {formatBRL(signedCents, { showSign: true })}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDelete(tx.id)}
                      disabled={isPending && deletingId === tx.id}
                      aria-label={`Excluir ${tx.description}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-deep-purple-muted transition-colors hover:bg-peach-soft hover:text-tertiary disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && <TransactionModal
        key={modalType}
        open
        initialType={modalType}
        categories={categories}
        defaultDate={todayISO}
        onClose={() => setModalOpen(false)}
      />}
    </>
  );
}
