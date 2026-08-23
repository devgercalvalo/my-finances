import { z } from "zod";
import { ACCOUNT_TYPES } from "../../domain/account-type";

// docs/03-features/accounts.md, sección 12.
export const createAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
  accountType: z.enum(ACCOUNT_TYPES, {
    message: "Selecciona un tipo de cuenta válido.",
  }),
  currencyCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Usa un código de moneda ISO 4217 (por ejemplo, MXN)."),
  institutionName: z
    .string()
    .trim()
    .max(150, "Máximo 150 caracteres.")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  openedOn: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || new Date(value) <= new Date(), {
      message: "La fecha de apertura no puede ser futura.",
    }),
});

export type CreateAccountFormValues = z.infer<typeof createAccountSchema>;
