import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialTransactions,
} from "@/infrastructure/database/schema";
import {
  loadMovementsByTransaction,
  type TransactionMovementItem,
} from "./support/load-movements";

export type TransactionDetail = {
  transactionId: string;
  transactionType: string;
  description: string;
  notes: string | null;
  categoryId: string | null;
  categoryName: string | null;
  operationDate: string;
  status: string;
  movements: TransactionMovementItem[];
  /** Si esta transacción ES una reversa, el id de la transacción original. */
  reversedTransactionId: string | null;
  /** Si esta transacción FUE revertida, el id de su reversa. */
  reversalTransactionId: string | null;
};

/**
 * Devuelve el detalle completo de una transacción, incluyendo sus
 * movimientos y, si aplica, su relación de reversa en ambos sentidos
 * (docs/03-features/transactions.md, sección 10 "Consultar detalle").
 * `null` si no existe o es ajena (RN-TXN-014).
 */
export async function getTransactionDetail(
  userId: string,
  transactionId: string,
): Promise<TransactionDetail | null> {
  const [row] = await db
    .select({
      transactionId: financialTransactions.transactionId,
      transactionType: financialTransactions.transactionType,
      description: financialTransactions.description,
      notes: financialTransactions.notes,
      categoryId: financialTransactions.categoryId,
      categoryName: financialCategories.name,
      operationDate: financialTransactions.operationDate,
      status: financialTransactions.status,
      reversedTransactionId: financialTransactions.reversedTransactionId,
    })
    .from(financialTransactions)
    .leftJoin(
      financialCategories,
      eq(financialCategories.categoryId, financialTransactions.categoryId),
    )
    .where(
      and(
        eq(financialTransactions.transactionId, transactionId),
        eq(financialTransactions.userId, userId),
      ),
    );

  if (!row) {
    return null;
  }

  const [movements, [reversal]] = await Promise.all([
    loadMovementsByTransaction([transactionId]).then(
      (map) => map.get(transactionId) ?? [],
    ),
    db
      .select({ transactionId: financialTransactions.transactionId })
      .from(financialTransactions)
      .where(
        and(
          eq(financialTransactions.reversedTransactionId, transactionId),
          eq(financialTransactions.userId, userId),
        ),
      ),
  ]);

  return {
    ...row,
    movements,
    reversalTransactionId: reversal?.transactionId ?? null,
  };
}
