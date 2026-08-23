import { listAccounts } from "@/modules/money/accounts";
import { getIncomeExpenseTotals } from "@/modules/money/transactions";
import { Money } from "@/shared/money/money";
import {
  currentPeriod,
  normalizePeriod,
  periodToDateRange,
  shiftPeriod,
} from "@/shared/dates/month-period";

/** RN-TRD-003: cantidades de meses permitidas; cualquier otro valor se normaliza a 6. */
export const MONTHS_COUNT_OPTIONS = [6, 12, 24] as const;
export type MonthsCountOption = (typeof MONTHS_COUNT_OPTIONS)[number];
const DEFAULT_MONTHS_COUNT: MonthsCountOption = 6;

/** RN-TRD-003. */
export function normalizeMonthsCount(
  value: number | string | undefined,
): MonthsCountOption {
  const numeric = typeof value === "string" ? Number(value) : value;
  return (MONTHS_COUNT_OPTIONS as readonly number[]).includes(numeric as number)
    ? (numeric as MonthsCountOption)
    : DEFAULT_MONTHS_COUNT;
}

export type MonthlyTrendPoint = {
  period: string;
  income: string;
  expense: string;
  savings: string;
  /** Altura de barra 0-100, normalizada contra el máximo del rango completo. */
  incomeHeightPercentage: number;
  expenseHeightPercentage: number;
};

export type MonthlyTrendData = {
  endPeriod: string;
  monthsCount: MonthsCountOption;
  currency: string;
  months: MonthlyTrendPoint[];
};

/**
 * Modelo de lectura de Tendencias (docs/03-features/trends.md; RN-TRD-004:
 * siempre meses calendario consecutivos que terminan en `endPeriod`).
 * Nunca escribe nada.
 */
export async function getMonthlyTrend(
  userId: string,
  endPeriod?: string,
  monthsCount?: number | string,
): Promise<MonthlyTrendData> {
  const resolvedEnd = normalizePeriod(endPeriod ?? currentPeriod());
  const count = normalizeMonthsCount(monthsCount);

  // Cronológico: el más antiguo primero.
  const periods = Array.from({ length: count }, (_, index) =>
    shiftPeriod(resolvedEnd, -(count - 1 - index)),
  );

  const accounts = await listAccounts(userId, { status: "ACTIVE" });
  const currency = accounts[0]?.currencyCode ?? "MXN";

  const totalsPerMonth = await Promise.all(
    periods.map((period) => {
      const range = periodToDateRange(period);
      return getIncomeExpenseTotals(userId, range.from, range.to);
    }),
  );

  const figures = periods.map((period, index) => {
    const income = Money.fromDecimalString(totalsPerMonth[index].income, currency);
    // Los movimientos de gasto se guardan negativos (ADR-002, sección 9);
    // se invierten aquí solo para presentar una magnitud positiva.
    const expense = Money.fromDecimalString(
      totalsPerMonth[index].expense,
      currency,
    ).negate();
    const savings = income.subtract(expense);
    return { period, income, expense, savings };
  });

  const maxValue = Math.max(
    1, // evita dividir entre 0 cuando todos los meses están vacíos
    ...figures.flatMap((figure) => [
      Number(figure.income.toDecimalString()),
      Number(figure.expense.toDecimalString()),
    ]),
  );

  const months: MonthlyTrendPoint[] = figures.map((figure) => ({
    period: figure.period,
    income: figure.income.toDecimalString(),
    expense: figure.expense.toDecimalString(),
    savings: figure.savings.toDecimalString(),
    incomeHeightPercentage: Math.round(
      (Number(figure.income.toDecimalString()) / maxValue) * 100,
    ),
    expenseHeightPercentage: Math.round(
      (Number(figure.expense.toDecimalString()) / maxValue) * 100,
    ),
  }));

  return {
    endPeriod: resolvedEnd,
    monthsCount: count,
    currency,
    months,
  };
}
