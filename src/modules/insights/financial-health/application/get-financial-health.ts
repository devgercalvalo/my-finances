import { getIncomeExpenseTotals } from "@/modules/money/transactions";
import { getNetWorth } from "@/modules/wealth/net-worth";
import { Money } from "@/shared/money/money";
import {
  currentPeriod,
  periodToDateRange,
  shiftPeriod,
} from "@/shared/dates/month-period";

/** RN-HEALTH-001/002: promedio de los últimos 3 meses calendario. */
const LOOKBACK_MONTHS = 3;

export type EmergencyFundLevel = "CRITICAL" | "LOW" | "ADEQUATE" | "SOLID";
export type DebtLevel = "NONE" | "LOW" | "MODERATE" | "HIGH";

export type EmergencyFundIndicator = {
  /** `null` = sin datos suficientes (RN-HEALTH-001, CA-HEALTH-003). */
  monthsCovered: number | null;
  level: EmergencyFundLevel | null;
  liquidBalance: string;
  averageMonthlyExpense: string;
};

export type DebtIndicator = {
  /** `null` = sin datos suficientes (RN-HEALTH-002, CA-HEALTH-003). */
  monthsToPayOff: number | null;
  level: DebtLevel | null;
  totalDebt: string;
  averageMonthlyIncome: string;
};

export type FinancialHealthData = {
  currency: string;
  emergencyFund: EmergencyFundIndicator;
  debt: DebtIndicator;
};

/**
 * Modelo de lectura de Salud financiera
 * (docs/03-features/financial-health.md). Reutiliza `getNetWorth`
 * (Wealth) y `getIncomeExpenseTotals` (Money, contrato público) en vez de
 * leer tablas directamente. Nunca escribe nada.
 */
export async function getFinancialHealth(userId: string): Promise<FinancialHealthData> {
  const endPeriod = currentPeriod();
  const startPeriod = shiftPeriod(endPeriod, -(LOOKBACK_MONTHS - 1));
  const from = periodToDateRange(startPeriod).from;
  const to = periodToDateRange(endPeriod).to;

  const [netWorth, totals] = await Promise.all([
    getNetWorth(userId),
    getIncomeExpenseTotals(userId, from, to),
  ]);

  const currency = netWorth.currency;
  const totalIncome = Money.fromDecimalString(totals.income, currency);
  // Los movimientos de gasto se guardan negativos (ADR-002, sección 9);
  // se invierten aquí solo para presentar una magnitud positiva.
  const totalExpense = Money.fromDecimalString(totals.expense, currency).negate();

  const averageMonthlyIncome = Number(totalIncome.toDecimalString()) / LOOKBACK_MONTHS;
  const averageMonthlyExpense = Number(totalExpense.toDecimalString()) / LOOKBACK_MONTHS;

  const liquidBalance = Money.fromDecimalString(netWorth.liquidAccountBalances, currency);
  const totalDebt = Money.fromDecimalString(netWorth.creditCardDebt, currency).add(
    Money.fromDecimalString(netWorth.liabilitiesBalance, currency),
  );

  const liquidBalanceNumber = Number(liquidBalance.toDecimalString());
  const totalDebtNumber = Number(totalDebt.toDecimalString());

  const monthsCovered =
    averageMonthlyExpense > 0 ? liquidBalanceNumber / averageMonthlyExpense : null;

  const monthsToPayOff =
    totalDebtNumber === 0
      ? 0
      : averageMonthlyIncome > 0
        ? totalDebtNumber / averageMonthlyIncome
        : null;

  return {
    currency,
    emergencyFund: {
      monthsCovered: monthsCovered === null ? null : round1(monthsCovered),
      level: monthsCovered === null ? null : classifyEmergencyFund(monthsCovered),
      liquidBalance: liquidBalance.toDecimalString(),
      averageMonthlyExpense: averageMonthlyExpense.toFixed(4),
    },
    debt: {
      monthsToPayOff: monthsToPayOff === null ? null : round1(monthsToPayOff),
      level: monthsToPayOff === null ? null : classifyDebt(monthsToPayOff),
      totalDebt: totalDebt.toDecimalString(),
      averageMonthlyIncome: averageMonthlyIncome.toFixed(4),
    },
  };
}

/** RN-HEALTH-003. */
function classifyEmergencyFund(months: number): EmergencyFundLevel {
  if (months < 1) return "CRITICAL";
  if (months < 3) return "LOW";
  if (months < 6) return "ADEQUATE";
  return "SOLID";
}

/** RN-HEALTH-004. */
function classifyDebt(months: number): DebtLevel {
  if (months <= 0) return "NONE";
  if (months < 3) return "LOW";
  if (months < 12) return "MODERATE";
  return "HIGH";
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
