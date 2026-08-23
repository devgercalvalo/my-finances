import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type IncomeExpenseTotals = {
  /** Suma de movimientos INCOME confirmados del rango (positivo). */
  income: string;
  /** Suma de movimientos EXPENSE confirmados del rango (negativo). */
  expense: string;
};

/**
 * Agregación pública de solo lectura: ingresos y gastos confirmados de un
 * rango, excluyendo TRANSFER y CREDIT_CARD_PAYMENT (mismo criterio que
 * RN-DASH-004/005). Pensada para que consumidores externos a Money
 * (Dashboard, Reports, Comparativo mensual, Tendencias, Financial Health)
 * obtengan esta cifra vía contrato público en vez de reimplementar la
 * misma consulta cada uno — igual razón que `getExpenseTotalsByCategory`,
 * que ya cumple este rol para Planning/Budgets.
 *
 * `accountId`/`categoryId` son opcionales (Reports los necesita para sus
 * filtros de pantalla; `categoryId` incluye automáticamente las
 * subcategorías de una categoría raíz, igual criterio que
 * `getExpenseTotalsByCategory`).
 */
export async function getIncomeExpenseTotals(
  userId: string,
  from: string,
  to: string,
  accountId?: string,
  categoryId?: string,
): Promise<IncomeExpenseTotals> {
  const conditions = [
    eq(financialTransactions.userId, userId),
    eq(financialTransactions.status, "CONFIRMED"),
    inArray(financialTransactions.transactionType, ["INCOME", "EXPENSE"]),
    gte(financialTransactions.operationDate, from),
    lte(financialTransactions.operationDate, to),
  ];
  if (accountId) {
    conditions.push(eq(financialMovements.accountId, accountId));
  }
  if (categoryId) {
    conditions.push(
      sql`(${financialTransactions.categoryId} = ${categoryId} or ${financialCategories.parentCategoryId} = ${categoryId})`,
    );
  }

  const [row] = await db
    .select({
      income: sql<string>`coalesce(sum(${financialMovements.amount}) filter (where ${financialTransactions.transactionType} = 'INCOME'), 0)`,
      expense: sql<string>`coalesce(sum(${financialMovements.amount}) filter (where ${financialTransactions.transactionType} = 'EXPENSE'), 0)`,
    })
    .from(financialTransactions)
    .innerJoin(
      financialMovements,
      eq(financialMovements.transactionId, financialTransactions.transactionId),
    )
    .leftJoin(
      financialCategories,
      eq(financialCategories.categoryId, financialTransactions.categoryId),
    )
    .where(and(...conditions));

  return row ?? { income: "0", expense: "0" };
}
