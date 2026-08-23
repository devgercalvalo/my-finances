import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type MonthlySummaryTotals = {
  /** Suma de movimientos de transacciones INCOME confirmadas (positivo). */
  income: string;
  /** Suma de movimientos de transacciones EXPENSE confirmadas (negativo). */
  expense: string;
};

/**
 * Agregación de ingresos/gastos del periodo (docs/04-api/dashboard.md,
 * sección 4-5). Excluye TRANSFER y CREDIT_CARD_PAYMENT (RN-DASH-004,
 * RN-DASH-005); solo transacciones CONFIRMED participan (RN-DASH-003), lo
 * que automáticamente excluye a las REVERSED (RN-DASH-006) sin necesitar
 * un estado adicional en Movement.
 *
 * Es una consulta de lectura optimizada propia de este modelo de lectura
 * (docs/02-architecture/folder-structure.md, sección 46) — no pertenece
 * al agregado Transaction y no debe usarse para escribir nada.
 */
export async function getMonthlySummary(
  userId: string,
  from: string,
  to: string,
): Promise<MonthlySummaryTotals> {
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
  /** Magnitud positiva del gasto (docs/03-features/dashboard.md, sección 10). */
  amount: string;
};

/**
 * Categorías de gasto con mayor consumo del periodo, ya agregadas en SQL
 * (RN-DASH-009: debe responder rápido sin importar cuántos movimientos
 * existan). Solo EXPENSE confirmadas y con categoría asignada.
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
    // inner join: descarta transacciones sin categoría (isNotNull abajo ya
    // lo garantiza, pero el inner join además nos da categoryName no-nulo).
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

  // El join + isNotNull garantizan categoryId no-nulo; se acota el tipo
  // aquí para no propagar `string | null` a la capa de aplicación.
  return rows
    .filter(
      (row): row is { categoryId: string; categoryName: string; amount: string } =>
        row.categoryId !== null,
    )
    .map((row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      amount: row.amount,
    }));
}
