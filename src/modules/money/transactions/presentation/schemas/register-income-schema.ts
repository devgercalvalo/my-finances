import { z } from "zod";
import {
  accountIdSchema,
  descriptionSchema,
  operationDateSchema,
  positiveAmountSchema,
} from "./shared";

export const registerIncomeSchema = z.object({
  accountId: accountIdSchema,
  amount: positiveAmountSchema,
  operationDate: operationDateSchema,
  description: descriptionSchema,
  categoryId: z.string().uuid().optional().or(z.literal("")),
});

export type RegisterIncomeFormValues = z.infer<typeof registerIncomeSchema>;
