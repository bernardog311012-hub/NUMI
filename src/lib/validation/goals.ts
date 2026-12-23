import { z } from "zod";
import { parseCurrencyToCents } from "@/lib/domain/finance";

export const createGoalSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Dê um nome para sua meta (mín. 2 letras).")
    .max(60, "Use no máximo 60 caracteres."),
  targetAmountCents: z
    .string()
    .transform((v) => parseCurrencyToCents(v))
    .refine((v) => v > 0, "Informe um valor alvo maior que zero."),
  deadlineDate: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== "" ? v.trim() : null))
    .refine(
      (v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "Escolha uma data válida."
    ),
  visualKey: z.string().default("target"),
  colorToken: z.enum(["mint", "lavender", "peach", "yellow"]).default("mint"),
  isFeatured: z.boolean().default(false),
});

export const addContributionSchema = z.object({
  goalId: z.string().uuid("Meta inválida."),
  amountCents: z
    .string()
    .transform((v) => parseCurrencyToCents(v))
    .refine((v) => v > 0, "Informe um valor maior que zero."),
  note: z
    .string()
    .trim()
    .max(80, "Use no máximo 80 caracteres.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  contributedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha uma data válida."),
});
