import { db } from "@/infrastructure/database/client";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import type { AccountNotFoundError } from "@/modules/money/accounts";
import {
  AccountNotActiveError,
  InvalidAmountError,
  NotACreditCardError,
  SameAccountError,
} from "../domain/transaction-errors";
import { assertAccountUsable } from "./support/assert-account-usable";
import { persistConfirmedTransaction } from "./support/persist-transaction";

export type RegisterCreditCardPaymentInput = {
  sourceAccountId: string;
  creditCardAccountId: string;
  amount: string;
  operationDate: string;
  description: string;
};

export type RegisterCreditCardPaymentError =
  | SameAccountError
  | AccountNotFoundError
  | AccountNotActiveError
  | NotACreditCardError
  | InvalidAmountError;

/**
 * Registra el pago de una tarjeta: crea una Transaction
 * CREDIT_CARD_PAYMENT con dos movimientos — salida de la cuenta de pago,
 * entrada a la tarjeta (RN-TXN-004; CA-TXN-004). Nunca se contabiliza
 * como gasto adicional (RN-TXN-005, CA-TXN-005): no acepta categoría.
 */
export async function registerCreditCardPayment(
  userId: string,
  input: RegisterCreditCardPaymentInput,
): Promise<Result<{ transactionId: string }, RegisterCreditCardPaymentError>> {
  if (input.sourceAccountId === input.creditCardAccountId) {
    return err(new SameAccountError());
  }

  const source = await assertAccountUsable(userId, input.sourceAccountId);
  if (!source.ok) {
    return source;
  }

  const creditCard = await assertAccountUsable(userId, input.creditCardAccountId);
  if (!creditCard.ok) {
    return creditCard;
  }

  if (creditCard.value.accountType !== "CREDIT_CARD") {
    return err(new NotACreditCardError());
  }

  const sourceAmount = Money.fromDecimalString(input.amount, source.value.currencyCode);
  if (!sourceAmount.isPositive()) {
    return err(new InvalidAmountError());
  }

  const creditCardAmount = Money.fromDecimalString(
    input.amount,
    creditCard.value.currencyCode,
  );

  const transactionId = await db.transaction((tx) =>
    persistConfirmedTransaction(tx, {
      userId,
      transactionType: "CREDIT_CARD_PAYMENT",
      categoryId: null,
      description: input.description,
      operationDate: input.operationDate,
      movements: [
        { accountId: source.value.accountId, amount: sourceAmount.negate() },
        { accountId: creditCard.value.accountId, amount: creditCardAmount },
      ],
    }),
  );

  return ok({ transactionId });
}
