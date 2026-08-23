import "server-only";
import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

/**
 * Gasto confirmado del rango para un conjunto puntual de categorías —
 * usada para resolver el monto del periodo *anterior* de las categorías
 * que resultaron "top" en el periodo actual (RN-CMP-005), sin volver a
 * calcular un ranking propio del periodo anterior. Sin duplicado en otro
 * módulo (a diferencia de los totales de ingreso/gasto y del top de
 * categorías, que ahora usan los contratos públicos de Money —
 * `getIncomeExpenseTotals`/`getTopExpenseCategories`).
 */
export async function getExpenseAmountsForCategories(
  userId: string,
  from: string,
  to: string,
  categoryIds: string[],
): Promise<Map<string, string>> {
  if (categoryIds.length === 0) {
    return new Map();
  }

  const rows = await db
    .select({
      categoryId: financialTransactions.categoryId,
      amount: sql<string>`coalesce(sum(-${financialMovements.amount}), 0)`,
    })
    .from(financialTransactions)
    .innerJoin(
      financialMovements,
      eq(financialMovements.transactionId, financialTransactions.transactionId),
    )
    .where(
      and(
        eq(financialTransactions.userId, userId),
        eq(financialTransactions.status, "CONFIRMED"),
        eq(financialTransactions.transactionType, "EXPENSE"),
        inArray(financialTransactions.categoryId, categoryIds),
        gte(financialTransactions.operationDate, from),
        lte(financialTransactions.operationDate, to),
      ),
    )
    .groupBy(financialTransactions.categoryId);

  const map = new Map<string, string>();
  for (const row of rows) {
    if (row.categoryId) {
      map.set(row.categoryId, row.amount);
    }
  }
  return map;
}
