import "server-only";
import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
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
 * Totales de ingresos/gastos de un mes (RN-TRD-001/002). Misma consulta
 * que `getMonthlySummary` del Dashboard, `getReportTotals` de Reports y
 * `getMonthlyTotals` del Comparativo mensual — cada modelo de lectura de
 * Insights trae su propia agregación optimizada
 * (docs/02-architecture/folder-structure.md, sección 46). Esta
 * duplicación x4 ya cruzó el criterio de "reutilización real" de la
 * sección 40; queda señalada en CHANGELOG.md como candidata a promoverse
 * a una función pública de Money, sin hacerlo en este incremento para no
 * arriesgar una refactorización de módulos ya probados y en producción.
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
