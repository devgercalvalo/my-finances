import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { financialAccounts, financialMovements } from "@/infrastructure/database/schema";

export type TransactionMovementItem = {
  movementId: string;
  accountId: string;
  accountName: string;
  amount: string;
  currencyCode: string;
};

/** Carga los movimientos (con el nombre de su cuenta) de una o varias transacciones. */
export async function loadMovementsByTransaction(
  transactionIds: string[],
): Promise<Map<string, TransactionMovementItem[]>> {
  const map = new Map<string, TransactionMovementItem[]>();

  if (transactionIds.length === 0) {
    return map;
  }

  const rows = await db
    .select({
      transactionId: financialMovements.transactionId,
      movementId: financialMovements.movementId,
      accountId: financialMovements.accountId,
      accountName: financialAccounts.name,
      amount: financialMovements.amount,
      currencyCode: financialMovements.currencyCode,
    })
    .from(financialMovements)
    .innerJoin(
      financialAccounts,
      eq(financialAccounts.accountId, financialMovements.accountId),
    )
    .where(inArray(financialMovements.transactionId, transactionIds));

  for (const row of rows) {
    const list = map.get(row.transactionId) ?? [];
    list.push({
      movementId: row.movementId,
      accountId: row.accountId,
      accountName: row.accountName,
      amount: row.amount,
      currencyCode: row.currencyCode,
    });
    map.set(row.transactionId, list);
  }

  return map;
}
