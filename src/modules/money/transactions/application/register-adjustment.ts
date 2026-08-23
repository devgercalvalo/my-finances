import { db } from "@/infrastructure/database/client";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import type { AccountNotFoundError } from "@/modules/money/accounts";
import { AccountNotActiveError, InvalidAmountError } from "../domain/transaction-errors";
import { assertAccountUsable } from "./support/assert-account-usable";
import { persistConfirmedTransaction } from "./support/persist-transaction";

export type RegisterAdjustmentInput = {
  accountId: string;
  /** Firmado: positivo o negativo (docs/04-api/transactions.md, sección 9). */
  amount: string;
  operationDate: string;
  description: string;
};

export type RegisterAdjustmentError =
  AccountNotFoundError | AccountNotActiveError | InvalidAmountError;

/**
 * Registra un ajuste: crea una Transaction ADJUSTMENT con un único
 * movimiento, usado principalmente para el saldo inicial de una cuenta o
 * una corrección excepcional (docs/03-features/transactions.md, sección 6).
 */
export async function registerAdjustment(
  userId: string,
  input: RegisterAdjustmentInput,
): Promise<Result<{ transactionId: string }, RegisterAdjustmentError>> {
  const account = await assertAccountUsable(userId, input.accountId);
  if (!account.ok) {
    return account;
  }

  const amount = Money.fromDecimalString(input.amount, account.value.currencyCode);
  if (amount.isZero()) {
    return err(new InvalidAmountError("El monto no puede ser cero."));
  }

  const transactionId = await db.transaction((tx) =>
    persistConfirmedTransaction(tx, {
      userId,
      transactionType: "ADJUSTMENT",
      categoryId: null,
      description: input.description,
      operationDate: input.operationDate,
      movements: [{ accountId: account.value.accountId, amount }],
    }),
  );

  return ok({ transactionId });
}
