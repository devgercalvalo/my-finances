import { listAccounts } from "@/modules/money/accounts";
import { getIncomeExpenseTotals } from "@/modules/money/transactions";
import { Money } from "@/shared/money/money";
import { ok, type Result } from "@/shared/domain/result";
import type { InvalidRangeError, RangeTooLargeError } from "../domain/report-errors";
import { validateReportRange } from "./support/validate-report-range";
import {
  getReportCategoryBreakdown,
  type ReportCategoryRow,
} from "../infrastructure/reports-read-model";

/** Moneda usada cuando el usuario todavía no tiene ninguna cuenta. */
const FALLBACK_CURRENCY = "MXN";

export type GetReportInput = {
  from: string;
  to: string;
  accountId?: string;
  categoryId?: string;
};

export type ReportSummary = {
  income: string;
  expense: string;
  savings: string;
  currency: string;
};

export type ReportCategorySubcategory = {
  categoryId: string;
  name: string;
  amount: string;
  percentage: number;
};

export type ReportCategoryBreakdownItem = {
  categoryId: string;
  name: string;
  amount: string;
  percentage: number;
  subcategories: ReportCategorySubcategory[];
};

export type ReportData = {
  range: { from: string; to: string };
  summary: ReportSummary;
  categoryBreakdown: ReportCategoryBreakdownItem[];
};

/**
 * Modelo de lectura de Reportes (docs/04-api/reports.md, sección 3;
 * docs/02-architecture/folder-structure.md, sección 46): combina
 * `getIncomeExpenseTotals` (Money, contrato público compartido con
 * Dashboard/Comparativo mensual/Tendencias) con `listAccounts` y su
 * propia consulta de desglose por categoría (`getReportCategoryBreakdown`,
 * sin duplicado en otro módulo). Nunca escribe nada (REP-001).
 */
export async function getReport(
  userId: string,
  input: GetReportInput,
): Promise<Result<ReportData, InvalidRangeError | RangeTooLargeError>> {
  const validation = validateReportRange(input.from, input.to);
  if (!validation.ok) {
    return validation;
  }

  const [accounts, totals, breakdownRows] = await Promise.all([
    listAccounts(userId, { status: "ACTIVE" }),
    getIncomeExpenseTotals(
      userId,
      input.from,
      input.to,
      input.accountId,
      input.categoryId,
    ),
    getReportCategoryBreakdown(
      userId,
      input.from,
      input.to,
      input.accountId,
      input.categoryId,
    ),
  ]);

  const currency = accounts[0]?.currencyCode ?? FALLBACK_CURRENCY;

  const income = Money.fromDecimalString(totals.income, currency);
  // Los movimientos de gasto se guardan negativos (ADR-002, sección 9); se
  // invierten aquí solo para presentar una magnitud positiva.
  const expense = Money.fromDecimalString(totals.expense, currency).negate();
  const savings = income.subtract(expense);
  const totalExpenseNumber = Number(expense.toDecimalString());

  return ok({
    range: { from: input.from, to: input.to },
    summary: {
      income: income.toDecimalString(),
      expense: expense.toDecimalString(),
      savings: savings.toDecimalString(),
      currency,
    },
    categoryBreakdown: buildCategoryBreakdown(
      breakdownRows,
      currency,
      totalExpenseNumber,
    ),
  });
}

/**
 * Agrupa las filas por categoría hoja en un árbol de raíz + subcategorías
 * (RN-REP-003). Una raíz puede tener gasto propio (transacciones
 * asignadas directamente a ella, sin subcategoría) además del gasto de
 * sus hijas; ambos se suman en `amount`, pero solo las hijas aparecen en
 * `subcategories` — el gasto directo de la raíz no genera una entrada
 * redundante con el mismo nombre.
 */
function buildCategoryBreakdown(
  rows: ReportCategoryRow[],
  currency: string,
  totalExpenseNumber: number,
): ReportCategoryBreakdownItem[] {
  type MutableRoot = {
    categoryId: string;
    name: string;
    amount: Money;
    subcategories: ReportCategorySubcategory[];
  };

  const roots = new Map<string, MutableRoot>();
  const rootOf = (categoryId: string, name: string): MutableRoot => {
    const existing = roots.get(categoryId);
    if (existing) {
      return existing;
    }
    const created: MutableRoot = {
      categoryId,
      name,
      amount: Money.zero(currency),
      subcategories: [],
    };
    roots.set(categoryId, created);
    return created;
  };

  for (const row of rows) {
    const rowAmount = Money.fromDecimalString(row.amount, currency);

    if (row.parentCategoryId) {
      const root = rootOf(row.parentCategoryId, row.parentName ?? row.name);
      root.amount = root.amount.add(rowAmount);
      root.subcategories.push({
        categoryId: row.categoryId,
        name: row.name,
        amount: rowAmount.toDecimalString(),
        percentage: percentageOf(rowAmount, totalExpenseNumber),
      });
    } else {
      const root = rootOf(row.categoryId, row.name);
      root.amount = root.amount.add(rowAmount);
    }
  }

  return Array.from(roots.values())
    .map((root) => ({
      categoryId: root.categoryId,
      name: root.name,
      amount: root.amount.toDecimalString(),
      percentage: percentageOf(root.amount, totalExpenseNumber),
      subcategories: root.subcategories.sort(
        (a, b) => Number(b.amount) - Number(a.amount),
      ),
    }))
    .sort((a, b) => Number(b.amount) - Number(a.amount));
}

function percentageOf(amount: Money, totalExpenseNumber: number): number {
  if (totalExpenseNumber <= 0) {
    return 0;
  }
  return Math.round((Number(amount.toDecimalString()) / totalExpenseNumber) * 100);
}
