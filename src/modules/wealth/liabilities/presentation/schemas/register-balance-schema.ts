import { z } from "zod";
import {
  balanceSourceSchema,
  nonNegativeBalanceSchema,
  requiredDateSchema,
} from "./shared";

export const registerBalanceSchema = z.object({
  balanceDate: requiredDateSchema,
  outstandingBalance: nonNegativeBalanceSchema,
  source: balanceSourceSchema,
  notes: z.string().trim().optional().or(z.literal("")),
});

export type RegisterBalanceFormValues = z.infer<typeof registerBalanceSchema>;
