import { db } from "@/infrastructure/database/client";
import { budgetCategories, budgets } from "@/infrastructure/database/schema";
import { periodToDateRange } from "@/shared/dates/month-period";
import { ok, type Result } from "@/shared/domain/result";
import { Money } from "@/shared/money/money";
import type { CategoryNotFoundError } from "@/modules/money/categories";
import { BUDGET_PERIOD_TYPE, DEFAULT_BUDGET_CURRENCY } from "../domain/budget-status";
import type {
  BudgetCategoryTypeMismatchError,
  DuplicateBudgetCategoryError,
  NoCategoriesError,
} from "../domain/budget-errors";
import { assertExpenseCategories } from "./support/assert-expense-categories";
import { assertNoDuplicateBudget } from "./support/assert-no-duplicate-budget";

export type CreateBudgetInput = {
  name: string;
  categoryIds: string[];
  /** `YYYY-MM`: se traduce a `period_start`/`period_end` (mes calendario completo). */
  period: string;
  amount: string;
  warningPercentage?: number;
};

export type CreateBudgetError =
  | CategoryNotFoundError
  | BudgetCategoryTypeMismatchError
  | NoCategoriesError
  | DuplicateBudgetCategoryError;

/**
 * Crea un presupuesto mensual (docs/03-features/budgets.md, caso de uso
 * "Crear presupuesto"; RN-BUD-001/002). El consumo nunca se captura aquí:
 * siempre se calcula (RN-BUD-005, ver `list-budgets.ts`).
 */
export async function createBudget(
  userId: string,
  input: CreateBudgetInput,
): Promise<Result<{ budgetId: string }, CreateBudgetError>> {
  const categories = await assertExpenseCategories(userId, input.categoryIds);
  if (!categories.ok) {
    return categories;
  }

  const { from, to } = periodToDateRange(input.period);

  const noDuplicates = await assertNoDuplicateBudget(userId, from, to, categories.value);
  if (!noDuplicates.ok) {
    return noDuplicates;
  }

  const amount = Money.fromDecimalString(input.amount, DEFAULT_BUDGET_CURRENCY);

  const budgetId = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(budgets)
      .values({
        userId,
        name: input.name,
        periodType: BUDGET_PERIOD_TYPE,
        periodStart: from,
        periodEnd: to,
        amount: amount.toDecimalString(),
        currencyCode: DEFAULT_BUDGET_CURRENCY,
        warningPercentage: String(input.warningPercentage ?? 80),
      })
      .returning({ budgetId: budgets.budgetId });

    await tx.insert(budgetCategories).values(
      categories.value.map((categoryId) => ({
        budgetId: row.budgetId,
        categoryId,
      })),
    );

    return row.budgetId;
  });

  return ok({ budgetId });
}
