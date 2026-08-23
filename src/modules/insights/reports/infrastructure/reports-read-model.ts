import "server-only";
import { and, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/infrastructure/database/client";
import {
  financialCategories,
  financialMovements,
  financialTransactions,
} from "@/infrastructure/database/schema";

export type ReportTotals = {
  /** Suma de movimientos INCOME confirmados del rango (positivo). */
  income: string;
  /** Suma de movimientos EXPENSE confirmados del rango (negativo). */
  expense: string;
};

/**
 * Totales de ingresos/gastos de un rango arbitrario (docs/04-api/reports.md,
 * sección 3). Igual que el modelo de lectura del Dashboard
 * (`getMonthlySummary`), pero sin acotar el rango a un mes calendario y
 * con filtros opcionales por cuenta y categoría (mismos parámetros que
 * `GET /reports/summary`). Excluye TRANSFER y CREDIT_CARD_PAYMENT
 * (RN-REP-002); solo transacciones CONFIRMED participan (RN-REP-001), lo
 * que excluye automáticamente a las REVERSED.
 */
export async function getReportTotals(
  userId: string,
  from: string,
  to: string,
  accountId?: string,
  categoryId?: string,
): Promise<ReportTotals> {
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
    // Incluye la categoría filtrada y, si es una raíz, sus subcategorías.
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

export type ReportCategoryRow = {
  categoryId: string;
  name: string;
  parentCategoryId: string | null;
  parentName: string | null;
  amount: string;
};

const parentCategories = alias(financialCategories, "parent_financial_categories");

/**
 * Gasto confirmado del rango, agrupado por categoría hoja, con su
 * categoría padre resuelta en la misma consulta (RN-REP-003: la vista de
 * resumen agrupa subcategorías bajo su categoría raíz). El agrupamiento en
 * un árbol de 2 niveles ocurre en la capa de aplicación
 * (`get-report.ts`); esta consulta solo entrega los totales por hoja.
 */
export async function getReportCategoryBreakdown(
  userId: string,
  from: string,
  to: string,
  accountId?: string,
  categoryId?: string,
): Promise<ReportCategoryRow[]> {
  const conditions = [
    eq(financialTransactions.userId, userId),
    eq(financialTransactions.status, "CONFIRMED"),
    eq(financialTransactions.transactionType, "EXPENSE"),
    isNotNull(financialTransactions.categoryId),
    gte(financialTransactions.operationDate, from),
    lte(financialTransactions.operationDate, to),
  ];
  if (accountId) {
    conditions.push(eq(financialMovements.accountId, accountId));
  }
  if (categoryId) {
    // Incluye la categoría filtrada y, si es una raíz, sus subcategorías.
    conditions.push(
      sql`(${financialTransactions.categoryId} = ${categoryId} or ${financialCategories.parentCategoryId} = ${categoryId})`,
    );
  }

  const rows = await db
    .select({
      categoryId: financialTransactions.categoryId,
      name: financialCategories.name,
      parentCategoryId: financialCategories.parentCategoryId,
      parentName: parentCategories.name,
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
    .leftJoin(
      parentCategories,
      eq(parentCategories.categoryId, financialCategories.parentCategoryId),
    )
    .where(and(...conditions))
    .groupBy(
      financialTransactions.categoryId,
      financialCategories.name,
      financialCategories.parentCategoryId,
      parentCategories.name,
    );

  return rows.filter((row): row is ReportCategoryRow => row.categoryId !== null);
}
