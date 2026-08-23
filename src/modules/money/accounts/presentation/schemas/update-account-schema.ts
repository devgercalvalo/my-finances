import { z } from "zod";

// Igual que create-account-schema, sin accountType ni currencyCode
// (RN-ACC-002: no se pueden modificar tras crear la cuenta).
export const updateAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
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

export type UpdateAccountFormValues = z.infer<typeof updateAccountSchema>;
