import { and, asc, eq, gte, lt, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialAccounts,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";
import { Money } from "@/shared/money/money";
import { err, ok, type Result } from "@/shared/domain/result";
import { AccountNotFoundError } from "../domain/account-errors";

export type CashFlowEntry = {
  movementId: string;
  transactionId: string;
  operationDate: string;
  description: string;
  transactionType: string;
  /** Monto firmado del movimiento (positivo incrementa el saldo, negativo lo disminuye). */
  amount: string;
  /** Saldo de la cuenta inmediatamente después de este movimiento (RN-CASHFLOW-002). */
  runningBalance: string;
};

export type AccountCashFlow = {
  accountId: string;
  accountName: string;
  currencyCode: string;
  entries: CashFlowEntry[];
};

/**
 * Flujo de efectivo de una cuenta (docs/03-features/cash-flow.md):
 * movimientos `CONFIRMED` del rango, cada uno con el saldo resultante de
 * la cuenta después de aplicarlo. El saldo corriente del primer
 * movimiento visible arranca desde la suma de todos los movimientos
 * `CONFIRMED` *anteriores* al rango (RN-CASHFLOW-002) — nunca desde
 * cero, aunque el rango filtrado no empiece en el origen de la cuenta.
 *
 * Mismo criterio de pertenencia y de "solo movimientos CONFIRMED cuentan
 * para el saldo" que `getAccountDetail` (RN-ACC-003).
 */
export async function getAccountCashFlow(
  userId: string,
  accountId: string,
  from: string,
  to: string,
): Promise<Result<AccountCashFlow, AccountNotFoundError>> {
  const [account] = await db
    .select({
      accountId: financialAccounts.accountId,
      name: financialAccounts.name,
      currencyCode: financialAccounts.currencyCode,
    })
    .from(financialAccounts)
    .where(
      and(
        eq(financialAccounts.accountId, accountId),
        eq(financialAccounts.userId, userId),
      ),
    );

  if (!account) {
    return err(new AccountNotFoundError());
  }

  const [before] = await db
    .select({ total: sql<string>`coalesce(sum(${financialMovements.amount}), 0)` })
    .from(financialMovements)
    .innerJoin(
      financialTransactions,
      eq(financialTransactions.transactionId, financialMovements.transactionId),
    )
    .where(
      and(
        eq(financialMovements.accountId, accountId),
        eq(financialMovements.status, "CONFIRMED"),
        lt(financialTransactions.operationDate, from),
      ),
    );

  const rows = await db
    .select({
      movementId: financialMovements.movementId,
      transactionId: financialMovements.transactionId,
      operationDate: financialTransactions.operationDate,
      description: financialTransactions.description,
      transactionType: financialTransactions.transactionType,
      amount: financialMovements.amount,
    })
    .from(financialMovements)
    .innerJoin(
      financialTransactions,
      eq(financialTransactions.transactionId, financialMovements.transactionId),
    )
    .where(
      and(
        eq(financialMovements.accountId, accountId),
        eq(financialMovements.status, "CONFIRMED"),
        gte(financialTransactions.operationDate, from),
        lte(financialTransactions.operationDate, to),
      ),
    )
    .orderBy(asc(financialTransactions.operationDate), asc(financialMovements.createdAt));

  let runningBalance = Money.fromDecimalString(
    before?.total ?? "0",
    account.currencyCode,
  );
  const entries: CashFlowEntry[] = rows.map((row) => {
    runningBalance = runningBalance.add(
      Money.fromDecimalString(row.amount, account.currencyCode),
    );
    return {
      movementId: row.movementId,
      transactionId: row.transactionId,
      operationDate: row.operationDate,
      description: row.description,
      transactionType: row.transactionType,
      amount: row.amount,
      runningBalance: runningBalance.toDecimalString(),
    };
  });

  return ok({
    accountId: account.accountId,
    accountName: account.name,
    currencyCode: account.currencyCode,
    entries,
  });
}
