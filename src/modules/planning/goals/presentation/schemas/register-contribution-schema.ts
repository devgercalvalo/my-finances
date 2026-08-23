import { z } from "zod";
import { contributionAmountSchema, contributionDateSchema } from "./shared";

export const registerContributionSchema = z.object({
  transactionId: z.string().uuid("Selecciona una transacción válida."),
  amount: contributionAmountSchema,
  contributionDate: contributionDateSchema,
});

export type RegisterContributionFormValues = z.infer<typeof registerContributionSchema>;
