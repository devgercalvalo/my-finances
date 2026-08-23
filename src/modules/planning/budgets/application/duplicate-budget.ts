import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { budgetCategories, budgets } from "@/infrastructure/database/schema";
import { periodToDateRange } from "@/shared/dates/month-period";
import { err, ok, type Result } from "@/shared/domain/result";
import {
  BudgetNotFoundError,
  type DuplicateBudgetCategoryError,
} from "../domain/budget-errors";
import { assertNoDuplicateBudget } from "./support/assert-no-duplicate-budget";

export type DuplicateBudgetInput = {
  /** `YYYY-MM` del nuevo periodo (docs/04-api/budgets.md, sección 8). */
  period: string;
};

/**
 * Duplica un presupuesto para un periodo distinto, copiando nombre,
 * categorías, monto y porcentaje de alerta (docs/03-features/budgets.md,
 * caso de uso "Duplicar presupuesto"). Rechaza duplicar hacia un periodo
 * donde ya exista un presupuesto activo con alguna de esas categorías
 * (mismo criterio que `createBudget`/`updateBudget`).
 */
export async function duplicateBudget(
  userId: string,
  budgetId: string,
  input: DuplicateBudgetInput,
): Promise<
  Result<{ budgetId: string }, BudgetNotFoundError | DuplicateBudgetCategoryError>
> {
  const [source] = await db
    .select()
    .from(budgets)
    .where(and(eq(budgets.budgetId, budgetId), eq(budgets.userId, userId)));

  if (!source) {
    return err(new BudgetNotFoundError());
  }

  const sourceCategories = await db
    .select({ categoryId: budgetCategories.categoryId })
    .from(budgetCategories)
    .where(eq(budgetCategories.budgetId, budgetId));

  const { from, to } = periodToDateRange(input.period);

  if (sourceCategories.length > 0) {
    const noDuplicates = await assertNoDuplicateBudget(
      userId,
      from,
      to,
      sourceCategories.map((category) => category.categoryId),
    );
    if (!noDuplicates.ok) {
      return noDuplicates;
    }
  }

  const newBudgetId = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(budgets)
      .values({
        userId,
        name: source.name,
        periodType: source.periodType,
        periodStart: from,
        periodEnd: to,
        amount: source.amount,
        currencyCode: source.currencyCode,
        warningPercentage: source.warningPercentage,
      })
      .returning({ budgetId: budgets.budgetId });

    if (sourceCategories.length > 0) {
      await tx.insert(budgetCategories).values(
        sourceCategories.map((category) => ({
          budgetId: row.budgetId,
          categoryId: category.categoryId,
        })),
      );
    }

    return row.budgetId;
  });

  return ok({ budgetId: newBudgetId });
}
