import { z } from "zod";

export const reverseTransactionSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type ReverseTransactionFormValues = z.infer<typeof reverseTransactionSchema>;
