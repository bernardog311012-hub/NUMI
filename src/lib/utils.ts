import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(cents: number, options?: { showSign?: boolean }): string {
  const value = cents / 100;
  const formatted = brlFormatter.format(Math.abs(value));

  if (options?.showSign) {
    if (cents > 0) return `+${formatted}`;
    if (cents < 0) return `-${formatted}`;
  } else if (cents < 0) {
    return `-${formatted}`;
  }

  return formatted;
}
