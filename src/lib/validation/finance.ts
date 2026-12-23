import { z } from "zod";
import { parseCurrencyToCents } from "@/lib/domain/finance";

export const createTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  description: z
    .string()
    .trim()
    .min(2, "Escreva uma descrição curta (mín. 2 letras).")
    .max(80, "Use no máximo 80 caracteres."),
  amountCents: z
    .string()
    .transform((v) => parseCurrencyToCents(v))
    .refine((v) => v > 0, "Informe um valor maior que zero."),
  categoryId: z.string().uuid("Selecione uma categoria válida."),
  occurredOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha uma data válida."),
});
