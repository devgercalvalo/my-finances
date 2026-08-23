import { and, eq, gte, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type ExpenseTotalByCategory = {
  categoryId: string;
  /** Magnitud positiva del gasto (los movimientos EXPENSE se guardan negativos). */
  amount: string;
};

/**
 * Agregación pública de solo lectura: gasto confirmado del periodo,
 * agrupado por categoría. Pensada para consumidores externos a Money que
 * necesitan comparar gasto real contra un plan (por ejemplo, Planning/
 * Budgets — docs/03-features/budgets.md, sección 16: "Budgets consulta
 * transacciones EXPENSE confirmadas mediante los contratos públicos de
 * Money"), sin que ese módulo consulte directamente las tablas de Money
 * (docs/02-architecture/folder-structure.md, sección 31).
 *
 * Solo transacciones EXPENSE confirmadas participan (equivalente a
 * RN-DASH-003/006 para gastos): una transacción revertida deja de
 * contarse automáticamente, porque su estado deja de ser CONFIRMED.
 */
export async function getExpenseTotalsByCategory(
  userId: string,
  from: string,
  to: string,
): Promise<ExpenseTotalByCategory[]> {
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
        isNotNull(financialTransactions.categoryId),
        gte(financialTransactions.operationDate, from),
        lte(financialTransactions.operationDate, to),
      ),
    )
    .groupBy(financialTransactions.categoryId);

  return rows.filter((row): row is ExpenseTotalByCategory => row.categoryId !== null);
}
