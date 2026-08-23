import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type MonthlyTotals = {
  /** Suma de movimientos INCOME confirmados del rango (positivo). */
  income: string;
  /** Suma de movimientos EXPENSE confirmados del rango (negativo). */
  expense: string;
};

/**
 * Totales de ingresos/gastos de un rango (RN-CMP-001/002). Misma consulta
 * que `getMonthlySummary` del Dashboard y `getReportTotals` de Reports —
 * cada modelo de lectura de Insights trae su propia agregación optimizada
 * (docs/02-architecture/folder-structure.md, sección 46), en vez de
 * compartir una función entre módulos hermanos.
 */
export async function getMonthlyTotals(
  userId: string,
  from: string,
  to: string,
): Promise<MonthlyTotals> {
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
    .where(
      and(
        eq(financialTransactions.userId, userId),
        eq(financialTransactions.status, "CONFIRMED"),
        inArray(financialTransactions.transactionType, ["INCOME", "EXPENSE"]),
        gte(financialTransactions.operationDate, from),
        lte(financialTransactions.operationDate, to),
      ),
    );

  return row ?? { income: "0", expense: "0" };
}

export type TopExpenseCategoryRow = {
  categoryId: string;
  categoryName: string;
  amount: string;
};

/** Categorías de gasto con mayor consumo del rango (RN-CMP-005). */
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

/**
 * Gasto confirmado del rango para un conjunto puntual de categorías —
 * usada para resolver el monto del periodo *anterior* de las categorías
 * que resultaron "top" en el periodo actual (RN-CMP-005), sin volver a
 * calcular un ranking propio del periodo anterior.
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
