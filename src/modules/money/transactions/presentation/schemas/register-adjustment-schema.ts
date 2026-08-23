import { z } from "zod";
import {
  accountIdSchema,
  descriptionSchema,
  operationDateSchema,
  signedAmountSchema,
} from "./shared";

export const registerAdjustmentSchema = z.object({
  accountId: accountIdSchema,
  amount: signedAmountSchema,
  operationDate: operationDateSchema,
  description: descriptionSchema,
});

export type RegisterAdjustmentFormValues = z.infer<typeof registerAdjustmentSchema>;
