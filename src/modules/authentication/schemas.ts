import { z } from "zod";
import { isAdultBirthDate } from "./age-verification";

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nome deve ter pelo menos 2 caracteres.")
      .max(120, "Nome deve ter no máximo 120 caracteres."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("E-mail inválido.")
      .max(191),
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres.")
      .max(128)
      .regex(/[A-Z]/, "A senha deve conter ao menos uma letra maiúscula.")
      .regex(/[a-z]/, "A senha deve conter ao menos uma letra minúscula.")
      .regex(/[0-9]/, "A senha deve conter ao menos um número."),
    birthDate: z.coerce.date({
      error: "Data de nascimento inválida.",
    }),
    termsAccepted: z.literal(true, {
      error: "É obrigatório aceitar os Termos de Uso.",
    }),
    privacyAccepted: z.literal(true, {
      error: "É obrigatório aceitar a Política de Privacidade.",
    }),
    ageConfirmed: z.literal(true, {
      error: "É obrigatório confirmar ter 18 anos ou mais.",
    }),
  })
  .refine((data) => isAdultBirthDate(data.birthDate), {
    message: "Plataforma exclusiva para maiores de 18 anos.",
    path: ["birthDate"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
  password: z.string().min(1, "Informe sua senha."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, "Token inválido."),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(128)
    .regex(/[A-Z]/, "A senha deve conter ao menos uma letra maiúscula.")
    .regex(/[a-z]/, "A senha deve conter ao menos uma letra minúscula.")
    .regex(/[0-9]/, "A senha deve conter ao menos um número."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
