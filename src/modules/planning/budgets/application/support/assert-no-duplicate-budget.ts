import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { budgetCategories, budgets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { DuplicateBudgetCategoryError } from "../../domain/budget-errors";

/**
 * Salvaguarda de producto (no es una regla documentada explícitamente,
 * ver CHANGELOG.md): impide crear/editar un presupuesto hacia un estado
 * donde comparta alguna categoría con otro presupuesto ACTIVE ya
 * existente en el mismo periodo exacto — evita mostrarle al usuario el
 * mismo consumo duplicado en dos tarjetas distintas.
 */
export async function assertNoDuplicateBudget(
  userId: string,
  periodStart: string,
  periodEnd: string,
  categoryIds: string[],
  excludeBudgetId?: string,
): Promise<Result<true, DuplicateBudgetCategoryError>> {
  const conditions = [
    eq(budgets.userId, userId),
    eq(budgets.status, "ACTIVE"),
    eq(budgets.periodStart, periodStart),
    eq(budgets.periodEnd, periodEnd),
  ];
  if (excludeBudgetId) {
    conditions.push(ne(budgets.budgetId, excludeBudgetId));
  }

  const rows = await db
    .select({ categoryId: budgetCategories.categoryId })
    .from(budgetCategories)
    .innerJoin(budgets, eq(budgets.budgetId, budgetCategories.budgetId))
    .where(and(...conditions, inArray(budgetCategories.categoryId, categoryIds)));

  if (rows.length > 0) {
    return err(new DuplicateBudgetCategoryError());
  }

  return ok(true);
}
