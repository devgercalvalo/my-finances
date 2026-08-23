import { db } from "@/infrastructure/database/client";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import type { AccountNotFoundError } from "@/modules/money/accounts";
import type { CategoryNotFoundError } from "@/modules/money/categories";
import {
  AccountNotActiveError,
  CategoryNotActiveError,
  CategoryTypeMismatchError,
  InvalidAmountError,
} from "../domain/transaction-errors";
import { assertAccountUsable } from "./support/assert-account-usable";
import { assertCategoryUsable } from "./support/assert-category-usable";
import { persistConfirmedTransaction } from "./support/persist-transaction";

export type RegisterIncomeInput = {
  accountId: string;
  amount: string;
  operationDate: string;
  description: string;
  categoryId?: string | null;
  /** Origen del registro cuando no viene de un formulario manual (por ejemplo, Automation/Imports). */
  notes?: string | null;
};

export type RegisterIncomeError =
  | AccountNotFoundError
  | AccountNotActiveError
  | CategoryNotFoundError
  | CategoryNotActiveError
  | CategoryTypeMismatchError
  | InvalidAmountError;

/**
 * Registra un ingreso: crea una Transaction INCOME con un movimiento
 * positivo (docs/03-features/transactions.md, sección 6; CA-TXN-001).
 */
export async function registerIncome(
  userId: string,
  input: RegisterIncomeInput,
): Promise<Result<{ transactionId: string }, RegisterIncomeError>> {
  const account = await assertAccountUsable(userId, input.accountId);
  if (!account.ok) {
    return account;
  }

  const amount = Money.fromDecimalString(input.amount, account.value.currencyCode);
  if (!amount.isPositive()) {
    return err(new InvalidAmountError());
  }

  let categoryId: string | null = null;
  if (input.categoryId) {
    const category = await assertCategoryUsable(userId, input.categoryId, "INCOME");
    if (!category.ok) {
      return category;
    }
    categoryId = category.value.categoryId;
  }

  const transactionId = await db.transaction((tx) =>
    persistConfirmedTransaction(tx, {
      userId,
      transactionType: "INCOME",
      categoryId,
      description: input.description,
      operationDate: input.operationDate,
      notes: input.notes ?? null,
      movements: [{ accountId: account.value.accountId, amount }],
    }),
  );

  return ok({ transactionId });
}
