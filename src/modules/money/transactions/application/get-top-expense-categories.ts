import { and, desc, eq, gte, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type TopExpenseCategoryRow = {
  categoryId: string;
  categoryName: string;
  /** Magnitud positiva del gasto (los movimientos EXPENSE se guardan negativos). */
  amount: string;
};

/**
 * Categorías de gasto con mayor consumo confirmado del rango, ya
 * agregadas y ordenadas en SQL (mismo criterio de exclusión que
 * `getIncomeExpenseTotals`). Contrato público para que Dashboard y el
 * Comparativo mensual no reimplementen la misma consulta.
 */
export async function getTopExpenseCategories(
  userId: string,
  from: string,
  to: string,
  limit: number,
): Promise<TopExpenseCategoryRow[]> {
  const rows = await db
    .select({
      categoryId: financialTransactions.categoryId,
      categoryName: financialCategories.name,
      amount: sql<string>`coalesce(sum(-${financialMovements.amount}), 0)`,
    })
    .from(financialTransactions)
    .innerJoin(
      financialMovements,
      eq(financialMovements.transactionId, financialTransactions.transactionId),
    )
    .innerJoin(
      financialCategories,
      eq(financialCategories.categoryId, financialTransactions.categoryId),
    )
    .where(
      and(
        eq(financialTransactions.userId, userId),
        eq(financialTransactions.status, "CONFIRMED"),
        eq(financialTransactions.transactionType, "EXPENSE"),
        isNotNull(financialTransactions.categoryId),
        gte(financialTransactions.operationDate, from),
        lte(financialTransactions.operationDate, to),
      ),
    )
    .groupBy(financialTransactions.categoryId, financialCategories.name)
    .orderBy(desc(sql`sum(-${financialMovements.amount})`))
    .limit(limit);

  return rows.filter((row): row is TopExpenseCategoryRow => row.categoryId !== null);
}
