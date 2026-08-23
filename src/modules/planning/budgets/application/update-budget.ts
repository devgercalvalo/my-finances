import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { budgetCategories, budgets } from "@/infrastructure/database/schema";
import { err, ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import type { CategoryNotFoundError } from "@/modules/money/categories";
import type {
  BudgetCategoryTypeMismatchError,
  DuplicateBudgetCategoryError,
  NoCategoriesError,
} from "../domain/budget-errors";
import { BudgetNotFoundError } from "../domain/budget-errors";
import { assertExpenseCategories } from "./support/assert-expense-categories";
import { assertNoDuplicateBudget } from "./support/assert-no-duplicate-budget";

export type UpdateBudgetInput = {
  name?: string;
  amount?: string;
  warningPercentage?: number;
  categoryIds?: string[];
};

export type UpdateBudgetError =
  | BudgetNotFoundError
  | CategoryNotFoundError
  | BudgetCategoryTypeMismatchError
  | NoCategoriesError
  | DuplicateBudgetCategoryError;

/**
 * Edita nombre, monto, porcentaje de alerta o categorías de un
 * presupuesto (docs/04-api/budgets.md, sección 6). Nunca recalcula ni
 * altera el consumo de periodos ya cerrados (RN-BUD-007): el consumo
 * siempre se deriva en tiempo real, así que editar aquí no toca ninguna
 * transacción histórica.
 */
export async function updateBudget(
  userId: string,
  budgetId: string,
  input: UpdateBudgetInput,
): Promise<Result<true, UpdateBudgetError>> {
  let categoryIds: string[] | undefined;
  if (input.categoryIds) {
    const validated = await assertExpenseCategories(userId, input.categoryIds);
    if (!validated.ok) {
      return validated;
    }
    categoryIds = validated.value;
  }

  const [existing] = await db
    .select({
      budgetId: budgets.budgetId,
      currencyCode: budgets.currencyCode,
      periodStart: budgets.periodStart,
      periodEnd: budgets.periodEnd,
    })
    .from(budgets)
    .where(and(eq(budgets.budgetId, budgetId), eq(budgets.userId, userId)));

  if (!existing) {
    return err(new BudgetNotFoundError());
  }

  if (categoryIds) {
    const noDuplicates = await assertNoDuplicateBudget(
      userId,
      existing.periodStart,
      existing.periodEnd,
      categoryIds,
      budgetId,
    );
    if (!noDuplicates.ok) {
      return noDuplicates;
    }
  }

  await db.transaction(async (tx) => {
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (input.name !== undefined) updates.name = input.name;
    if (input.amount !== undefined) {
      updates.amount = Money.fromDecimalString(
        input.amount,
        existing.currencyCode,
      ).toDecimalString();
    }
    if (input.warningPercentage !== undefined) {
      updates.warningPercentage = String(input.warningPercentage);
    }

    await tx.update(budgets).set(updates).where(eq(budgets.budgetId, budgetId));

    if (categoryIds) {
      await tx.delete(budgetCategories).where(eq(budgetCategories.budgetId, budgetId));
      await tx
        .insert(budgetCategories)
        .values(categoryIds.map((categoryId) => ({ budgetId, categoryId })));
    }
  });

  return ok(true);
}
