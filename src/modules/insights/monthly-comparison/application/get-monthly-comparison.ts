import { listAccounts } from "@/modules/money/accounts";
import {
  getIncomeExpenseTotals,
  getTopExpenseCategories,
} from "@/modules/money/transactions";
import { Money } from "@/shared/money/money";
import {
  currentPeriod,
  normalizePeriod,
  periodToDateRange,
  previousPeriod,
} from "@/shared/dates/month-period";
import { getExpenseAmountsForCategories } from "../infrastructure/monthly-comparison-read-model";

const TOP_CATEGORIES_LIMIT = 6;
/** Moneda usada cuando el usuario todavía no tiene ninguna cuenta. */
const FALLBACK_CURRENCY = "MXN";

export type ComparisonFigure = {
  current: string;
  previous: string;
  deltaAmount: string;
  /** RN-CMP-004: `null` cuando no existe una base de comparación válida. */
  variationPercentage: number | null;
};

export type CategoryComparisonItem = {
  categoryId: string;
  name: string;
  current: string;
  previous: string;
  variationPercentage: number | null;
};

export type MonthlyComparisonData = {
  period: string;
  previousPeriod: string;
  currency: string;
  income: ComparisonFigure;
  expense: ComparisonFigure;
  savings: ComparisonFigure;
  topCategories: CategoryComparisonItem[];
};

/**
 * Modelo de lectura del Comparativo mensual
 * (docs/03-features/monthly-comparison.md; RN-CMP-003: siempre contra el
 * mes calendario inmediatamente anterior). Nunca escribe nada.
 */
export async function getMonthlyComparison(
  userId: string,
  period?: string,
): Promise<MonthlyComparisonData> {
  const resolvedPeriod = normalizePeriod(period ?? currentPeriod());
  const comparisonPeriod = previousPeriod(resolvedPeriod);
  const currentRange = periodToDateRange(resolvedPeriod);
  const previousRange = periodToDateRange(comparisonPeriod);

  const [accounts, currentTotals, previousTotals, topCategoryRows] = await Promise.all([
    listAccounts(userId, { status: "ACTIVE" }),
    getIncomeExpenseTotals(userId, currentRange.from, currentRange.to),
    getIncomeExpenseTotals(userId, previousRange.from, previousRange.to),
    getTopExpenseCategories(
      userId,
      currentRange.from,
      currentRange.to,
      TOP_CATEGORIES_LIMIT,
    ),
  ]);

  const previousCategoryAmounts = await getExpenseAmountsForCategories(
    userId,
    previousRange.from,
    previousRange.to,
    topCategoryRows.map((row) => row.categoryId),
  );

  const currency = accounts[0]?.currencyCode ?? FALLBACK_CURRENCY;

  const currentIncome = Money.fromDecimalString(currentTotals.income, currency);
  const previousIncome = Money.fromDecimalString(previousTotals.income, currency);
  // Los movimientos de gasto se guardan negativos (ADR-002, sección 9); se
  // invierten aquí solo para presentar una magnitud positiva.
  const currentExpense = Money.fromDecimalString(
    currentTotals.expense,
    currency,
  ).negate();
  const previousExpense = Money.fromDecimalString(
    previousTotals.expense,
    currency,
  ).negate();
  const currentSavings = currentIncome.subtract(currentExpense);
  const previousSavings = previousIncome.subtract(previousExpense);

  const topCategories: CategoryComparisonItem[] = topCategoryRows.map((row) => {
    const currentAmount = Money.fromDecimalString(row.amount, currency);
    const previousAmount = Money.fromDecimalString(
      previousCategoryAmounts.get(row.categoryId) ?? "0",
      currency,
    );
    return {
      categoryId: row.categoryId,
      name: row.categoryName,
      current: currentAmount.toDecimalString(),
      previous: previousAmount.toDecimalString(),
      variationPercentage: computeVariationPercentage(currentAmount, previousAmount),
    };
  });

  return {
    period: resolvedPeriod,
    previousPeriod: comparisonPeriod,
    currency,
    income: buildFigure(currentIncome, previousIncome),
    expense: buildFigure(currentExpense, previousExpense),
    savings: buildFigure(currentSavings, previousSavings),
    topCategories,
  };
}

function buildFigure(current: Money, previous: Money): ComparisonFigure {
  return {
    current: current.toDecimalString(),
    previous: previous.toDecimalString(),
    deltaAmount: current.subtract(previous).toDecimalString(),
    variationPercentage: computeVariationPercentage(current, previous),
  };
}

/** RN-CMP-004. */
function computeVariationPercentage(current: Money, previous: Money): number | null {
  const currentNumber = Number(current.toDecimalString());
  const previousNumber = Number(previous.toDecimalString());

  if (previousNumber === 0) {
    return currentNumber === 0 ? 0 : null;
  }

  return Math.round(((currentNumber - previousNumber) / Math.abs(previousNumber)) * 100);
}
