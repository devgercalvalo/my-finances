import { db } from "@/infrastructure/database/client";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import type { AccountNotFoundError } from "@/modules/money/accounts";
import {
  AccountNotActiveError,
  CurrencyMismatchError,
  InvalidAmountError,
  SameAccountError,
} from "../domain/transaction-errors";
import { assertAccountUsable } from "./support/assert-account-usable";
import { persistConfirmedTransaction } from "./support/persist-transaction";

export type RegisterTransferInput = {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: string;
  operationDate: string;
  description: string;
};

export type RegisterTransferError =
  | SameAccountError
  | AccountNotFoundError
  | AccountNotActiveError
  | CurrencyMismatchError
  | InvalidAmountError;

/**
 * Registra una transferencia: crea una Transaction TRANSFER con dos
 * movimientos que se cancelan entre sí (RN-TXN-003, RN-TXN-008; CA-TXN-003).
 * Nunca acepta categoría (RN-TXN-005): el tipo de entrada ni siquiera
 * tiene ese campo.
 */
export async function registerTransfer(
  userId: string,
  input: RegisterTransferInput,
): Promise<Result<{ transactionId: string }, RegisterTransferError>> {
  if (input.sourceAccountId === input.destinationAccountId) {
    return err(new SameAccountError());
  }

  const source = await assertAccountUsable(userId, input.sourceAccountId);
  if (!source.ok) {
    return source;
  }

  const destination = await assertAccountUsable(userId, input.destinationAccountId);
  if (!destination.ok) {
    return destination;
  }

  if (source.value.currencyCode !== destination.value.currencyCode) {
    return err(new CurrencyMismatchError());
  }

  const amount = Money.fromDecimalString(input.amount, source.value.currencyCode);
  if (!amount.isPositive()) {
    return err(new InvalidAmountError());
  }

  const transactionId = await db.transaction((tx) =>
    persistConfirmedTransaction(tx, {
      userId,
      transactionType: "TRANSFER",
      categoryId: null,
      description: input.description,
      operationDate: input.operationDate,
      movements: [
        { accountId: source.value.accountId, amount: amount.negate() },
        { accountId: destination.value.accountId, amount },
      ],
    }),
  );

  return ok({ transactionId });
}
