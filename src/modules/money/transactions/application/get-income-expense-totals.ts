import { and, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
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
 * RN-DASH-004/005). Pensada para que consumidores externos a Money (por
 * ejemplo, Insights/Financial-health) obtengan esta cifra vía contrato
 * público en vez de reimplementar la misma consulta — igual razón que
 * `getExpenseTotalsByCategory`, que ya cumple este rol para Planning/
 * Budgets. A diferencia de esa función, esta no depende de categorías.
 *
 * Nota (ver CHANGELOG.md, sección Pending): Dashboard, Reports, el
 * Comparativo mensual y Tendencias ya tenían, cada uno, su propia copia
 * de esta misma consulta antes de que existiera esta función pública; no
 * se refactorizaron para usarla en este incremento (evitar tocar código
 * ya probado sin que el usuario lo pida), pero cualquier módulo nuevo
 * que necesite esta cifra debería usar esta función en vez de duplicarla
 * una vez más.
 */
export async function getIncomeExpenseTotals(
  userId: string,
  from: string,
  to: string,
): Promise<IncomeExpenseTotals> {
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
