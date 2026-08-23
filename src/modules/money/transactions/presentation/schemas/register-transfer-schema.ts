import { z } from "zod";
import {
  accountIdSchema,
  descriptionSchema,
  operationDateSchema,
  positiveAmountSchema,
} from "./shared";

// RN-TXN-009 (cuentas distintas) se valida en el caso de uso, no aquí:
// requiere conocer ambos valores juntos y el caso de uso ya lo hace de
// forma atómica junto con la existencia de las cuentas.
export const registerTransferSchema = z.object({
  sourceAccountId: accountIdSchema,
  destinationAccountId: accountIdSchema,
  amount: positiveAmountSchema,
  operationDate: operationDateSchema,
  description: descriptionSchema,
});

export type RegisterTransferFormValues = z.infer<typeof registerTransferSchema>;
