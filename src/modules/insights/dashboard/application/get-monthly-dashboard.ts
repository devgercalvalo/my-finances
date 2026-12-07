import { listAccounts, type AccountListItem } from "@/modules/money/accounts";
import { sortAccountsByBalanceDesc } from "../domain/account-order";
import {
  getIncomeExpenseTotals,
  getTopExpenseCategories,
  listTransactions,
  type TransactionListItem,
} from "@/modules/money/transactions";
import { listBudgets, type BudgetListItem } from "@/modules/planning/budgets";
import { listGoals, type GoalListItem } from "@/modules/planning/goals";
import { getNetWorth } from "@/modules/wealth/net-worth";
import { Money } from "@/shared/money/money";
import {
  currentPeriod,
  normalizePeriod,
  periodToDateRange,
} from "@/shared/dates/month-period";

const TOP_CATEGORIES_LIMIT = 6;
const RECENT_TRANSACTIONS_LIMIT = 5;
/** Moneda usada cuando el usuario todavía no tiene ninguna cuenta. */
const FALLBACK_CURRENCY = "MXN";

export type MonthlySummary = {
  income: string;
  expense: string;
  savings: string;
  currency: string;
};

export type FinancialState = {
  availableBalance: string;
  netWorth: string;
  /** Deuda total: tarjetas de crédito (Money) + pasivos (Wealth) — docs/03-features/liabilities.md, sección 18. */
  debt: string;
  currency: string;
};

export type TopCategoryItem = {
  categoryId: string;
  name: string;
  amount: string;
  percentage: number;
};

export type DashboardData = {
  period: string;
  summary: MonthlySummary;
  financialState: FinancialState;
  accounts: AccountListItem[];
  topCategories: TopCategoryItem[];
  recentTransactions: TransactionListItem[];
  budgets: BudgetListItem[];
  goals: GoalListItem[];
};

/**
 * Modelo de lectura del Dashboard (docs/04-api/dashboard.md;
 * docs/02-architecture/folder-structure.md, sección 46): combina casos de
 * uso públicos ya existentes de Money (`listAccounts`, `listTransactions`,
 * `getIncomeExpenseTotals`, `getTopExpenseCategories`), Planning
 * (`listBudgets`, `listGoals`) y Wealth (`getNetWorth`, el cálculo
 * canónico de patrimonio neto — docs/04-api/dashboard.md, sección 5:
 * "financialState.netWorth proviene de GET /api/v1/net-worth"). Ya no
 * mantiene sus propias agregaciones SQL (`getMonthlySummary`/
 * `getTopExpenseCategories` vivían en `infrastructure/dashboard-read-model.ts`
 * antes de que existieran esos contratos públicos en Money). Nunca
 * escribe nada (DASH-005).
 */
export async function getDashboard(
  userId: string,
  period?: string,
): Promise<DashboardData> {
  const resolvedPeriod = normalizePeriod(period ?? currentPeriod());
  const { from, to } = periodToDateRange(resolvedPeriod);

  const [
    accounts,
    monthlyTotals,
    topCategoryRows,
    recentTransactions,
    activeBudgets,
    activeGoals,
    netWorth,
  ] = await Promise.all([
    listAccounts(userId, { status: "ACTIVE" }),
    getIncomeExpenseTotals(userId, from, to),
    getTopExpenseCategories(userId, from, to, TOP_CATEGORIES_LIMIT),
    listTransactions(
      userId,
      { status: "CONFIRMED" },
      { pageSize: RECENT_TRANSACTIONS_LIMIT },
    ),
    listBudgets(userId, { period: resolvedPeriod, status: "ACTIVE" }),
    listGoals(userId, { status: "ACTIVE" }),
    getNetWorth(userId),
  ]);

  // docs/03-features/dashboard.md, sección 17: prioriza los presupuestos
  // más cerca de su límite o ya excedidos.
  const budgets = [...activeBudgets].sort(
    (a, b) => b.consumedPercentage - a.consumedPercentage,
  );

  // docs/03-features/goals.md, sección 16: prioriza las metas de mayor
  // prioridad, y entre metas con la misma prioridad, la más próxima a su
  // fecha objetivo (listGoals ya ordena así — RN-GOL-009 ya filtra ACTIVE).
  const goals = activeGoals;

  const currency = accounts[0]?.currencyCode ?? FALLBACK_CURRENCY;

  const income = Money.fromDecimalString(monthlyTotals.income, currency);
  // Los movimientos de gasto se guardan negativos (ADR-002, sección 9);
  // se invierten aquí solo para presentar una magnitud positiva.
  const expense = Money.fromDecimalString(monthlyTotals.expense, currency).negate();
  const savings = income.subtract(expense);

  const debt = Money.fromDecimalString(netWorth.creditCardDebt, netWorth.currency).add(
    Money.fromDecimalString(netWorth.liabilitiesBalance, netWorth.currency),
  );

  const totalExpenseNumber = Number(expense.toDecimalString());
  const topCategories: TopCategoryItem[] = topCategoryRows.map((row) => ({
    categoryId: row.categoryId,
    name: row.categoryName,
    amount: row.amount,
    percentage:
      totalExpenseNumber > 0
        ? Math.round((Number(row.amount) / totalExpenseNumber) * 100)
        : 0,
  }));

  return {
    period: resolvedPeriod,
    summary: {
      income: income.toDecimalString(),
      expense: expense.toDecimalString(),
      savings: savings.toDecimalString(),
      currency,
    },
    financialState: {
      availableBalance: netWorth.liquidAccountBalances,
      netWorth: netWorth.netWorth,
      debt: debt.toDecimalString(),
      currency: netWorth.currency,
    },
    accounts: sortAccountsByBalanceDesc(accounts),
    topCategories,
    recentTransactions: recentTransactions.data,
    budgets,
    goals,
  };
}
