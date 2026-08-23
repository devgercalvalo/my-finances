import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  budgetCategories,
  budgets,
  financialCategories,
} from "@/infrastructure/database/schema";
import { getExpenseTotalsByCategory } from "@/modules/money/transactions";
import { normalizePeriod, periodToDateRange } from "@/shared/dates/month-period";
import { Money } from "@/shared/money/money";

export type BudgetCategorySummary = { categoryId: string; name: string };

export type BudgetListItem = {
  budgetId: string;
  name: string;
  periodStart: string;
  periodEnd: string;
  amount: string;
  currencyCode: string;
  warningPercentage: number;
  status: string;
  categories: BudgetCategorySummary[];
  consumedAmount: string;
  availableAmount: string;
  consumedPercentage: number;
};

export type ListBudgetsFilters = {
  period?: string;
  status?: string;
};

/**
 * Lista los presupuestos del usuario para un periodo, con su consumo ya
 * calculado (RN-BUD-005; docs/04-api/budgets.md, sección 3). Nunca lee
 * `consumedAmount` de una columna: siempre se agrega en tiempo real desde
 * `getExpenseTotalsByCategory` (contrato público de Money).
 */
export async function listBudgets(
  userId: string,
  filters: ListBudgetsFilters = {},
): Promise<BudgetListItem[]> {
  const period = normalizePeriod(filters.period);
  const { from, to } = periodToDateRange(period);

  const conditions = [
    eq(budgets.userId, userId),
    eq(budgets.periodStart, from),
    eq(budgets.periodEnd, to),
  ];
  if (filters.status) {
    conditions.push(eq(budgets.status, filters.status));
  }

  const [budgetRows, categoryRows, expenseTotals] = await Promise.all([
    db
      .select()
      .from(budgets)
      .where(and(...conditions)),
    // budget_categories no tiene userId propio: se filtra uniendo contra
    // budgets con las mismas condiciones (periodo/usuario/estado), en vez
    // de depender de los ids ya resueltos por la consulta anterior.
    db
      .select({
        budgetId: budgetCategories.budgetId,
        categoryId: budgetCategories.categoryId,
        name: financialCategories.name,
      })
      .from(budgetCategories)
      .innerJoin(budgets, eq(budgets.budgetId, budgetCategories.budgetId))
      .innerJoin(
        financialCategories,
        eq(financialCategories.categoryId, budgetCategories.categoryId),
      )
      .where(and(...conditions)),
    getExpenseTotalsByCategory(userId, from, to),
  ]);

  const categoriesByBudget = new Map<string, BudgetCategorySummary[]>();
  for (const row of categoryRows) {
    const list = categoriesByBudget.get(row.budgetId) ?? [];
    list.push({ categoryId: row.categoryId, name: row.name });
    categoriesByBudget.set(row.budgetId, list);
  }

  const expenseByCategory = new Map(
    expenseTotals.map((row) => [row.categoryId, row.amount]),
  );

  return budgetRows.map((budget) => {
    const categories = categoriesByBudget.get(budget.budgetId) ?? [];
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
            (Number(consumed.toDecimalString()) / Number(amount.toDecimalString())) *
              1000,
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
  });
}
