import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  budgetCategories,
  budgets,
  financialCategories,
} from "@/infrastructure/database/schema";
import { getExpenseTotalsByCategory } from "@/modules/money/transactions";
import { Money } from "@/shared/money/money";
import type { BudgetCategorySummary, BudgetListItem } from "./list-budgets";

export type BudgetDetail = BudgetListItem;

/**
 * Devuelve el detalle de un presupuesto con su consumo calculado
 * (docs/04-api/budgets.md, sección 5). `null` si no existe o es ajeno
 * (RN-BUD-009).
 */
export async function getBudgetDetail(
  userId: string,
  budgetId: string,
): Promise<BudgetDetail | null> {
  const [budget] = await db
    .select()
    .from(budgets)
    .where(and(eq(budgets.budgetId, budgetId), eq(budgets.userId, userId)));

  if (!budget) {
    return null;
  }

  const [categoryRows, expenseTotals] = await Promise.all([
    db
      .select({
        categoryId: budgetCategories.categoryId,
        name: financialCategories.name,
      })
      .from(budgetCategories)
      .innerJoin(
        financialCategories,
        eq(financialCategories.categoryId, budgetCategories.categoryId),
      )
      .where(eq(budgetCategories.budgetId, budgetId)),
    getExpenseTotalsByCategory(userId, budget.periodStart, budget.periodEnd),
  ]);

  const categories: BudgetCategorySummary[] = categoryRows;
  const expenseByCategory = new Map(
    expenseTotals.map((row) => [row.categoryId, row.amount]),
  );

  const consumed = categories.reduce(
    (total, category) =>
      total.add(
        Money.fromDecimalString(
          expenseByCategory.get(category.categoryId) ?? "0",
          budget.currencyCode,
        ),
      ),
    Money.zero(budget.currencyCode),
  );
  const amount = Money.fromDecimalString(budget.amount, budget.currencyCode);
  const available = amount.subtract(consumed);
  const consumedPercentage =
    Number(amount.toDecimalString()) > 0
      ? Math.round(
          (Number(consumed.toDecimalString()) / Number(amount.toDecimalString())) * 1000,
        ) / 10
      : 0;

  return {
    budgetId: budget.budgetId,
    name: budget.name,
    periodStart: budget.periodStart,
    periodEnd: budget.periodEnd,
    amount: budget.amount,
    currencyCode: budget.currencyCode,
    warningPercentage: Number(budget.warningPercentage),
    status: budget.status,
    categories,
    consumedAmount: consumed.toDecimalString(),
    availableAmount: available.toDecimalString(),
    consumedPercentage,
  };
}
