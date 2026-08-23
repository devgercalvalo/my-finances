import { z } from "zod";
import {
  accountIdSchema,
  descriptionSchema,
  operationDateSchema,
  positiveAmountSchema,
} from "./shared";

export const registerCreditCardPaymentSchema = z.object({
  sourceAccountId: accountIdSchema,
  creditCardAccountId: accountIdSchema,
  amount: positiveAmountSchema,
  operationDate: operationDateSchema,
  description: descriptionSchema,
});

export type RegisterCreditCardPaymentFormValues = z.infer<
  typeof registerCreditCardPaymentSchema
>;
