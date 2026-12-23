import { z } from "zod";

const CURRENT_YEAR = new Date().getFullYear();

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres."),
});

export const signUpSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Informe como você prefere ser chamado (mín. 2 letras).")
      .max(60, "Use no máximo 60 caracteres."),
    email: z.string().trim().email("Informe um e-mail válido."),
    password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres."),
    birthYear: z.coerce
      .number()
      .int("Informe um ano válido.")
      .min(CURRENT_YEAR - 22, "A NUMI é focada em jovens de 12 a 21 anos.")
      .max(CURRENT_YEAR - 12, "É preciso ter pelo menos 12 anos para usar a NUMI."),
    parentalConsent: z.boolean().default(false),
    acceptedPrivacy: z
      .boolean()
      .refine((v) => v === true, "Aceite a política de privacidade para continuar."),
  })
  .superRefine((data, ctx) => {
    const age = CURRENT_YEAR - data.birthYear;
    if (age < 18 && !data.parentalConsent) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["parentalConsent"],
        message:
          "Para menores de 18 anos, confirme a ciência/autorização de um responsável (LGPD).",
      });
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
