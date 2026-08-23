import { listTransactions, type TransactionListItem } from "@/modules/money/transactions";
import { err, ok, type Result } from "@/shared/domain/result";
import type { InvalidRangeError, RangeTooLargeError } from "../domain/report-errors";
import { validateReportRange } from "./support/validate-report-range";

export type ExportTransactionsCsvInput = {
  from: string;
  to: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
};

const CSV_HEADER = "operation_date,description,category,account,type,amount,currency";
const EXPORT_PAGE_SIZE = 100;

/**
 * Genera el CSV de exportación (docs/04-api/reports.md, sección 4;
 * RN-REP-004: respeta exactamente los mismos filtros vigentes en
 * pantalla). Pagina internamente sobre `listTransactions` hasta agotar el
 * resultado — el único límite documentado es el de rango de fechas
 * (docs/03-features/reports.md, sección 10), no uno de filas.
 *
 * RN-REP-001: los reportes solo usan transacciones CONFIRMED — a
 * diferencia del historial de Movimientos, aquí no es configurable.
 */
export async function exportTransactionsCsv(
  userId: string,
  input: ExportTransactionsCsvInput,
): Promise<Result<string, InvalidRangeError | RangeTooLargeError>> {
  const validation = validateReportRange(input.from, input.to);
  if (!validation.ok) {
    return err(validation.error);
  }

  const filters = {
    from: input.from,
    to: input.to,
    accountId: input.accountId,
    categoryId: input.categoryId,
    transactionType: input.transactionType,
    status: "CONFIRMED",
  };

  const lines: string[] = [CSV_HEADER];
  let page = 1;
  let totalItems = Infinity;
  while ((page - 1) * EXPORT_PAGE_SIZE < totalItems) {
    const result = await listTransactions(userId, filters, {
      page,
      pageSize: EXPORT_PAGE_SIZE,
    });
    totalItems = result.totalItems;
    for (const transaction of result.data) {
      lines.push(toCsvRow(transaction));
    }
    page += 1;
  }

  return ok(lines.join("\n"));
}

/** Igual criterio que `TransactionRow`: el "monto a mostrar" es el movimiento positivo. */
function toCsvRow(transaction: TransactionListItem): string {
  const accountsLabel = transaction.movements
    .map((movement) => movement.accountName)
    .join(" → ");
  const displayMovement =
    transaction.movements.find((movement) => Number(movement.amount) > 0) ??
    transaction.movements[0];

  return [
    transaction.operationDate,
    csvEscape(transaction.description),
    csvEscape(transaction.categoryName ?? ""),
    csvEscape(accountsLabel),
    transaction.transactionType,
    displayMovement?.amount ?? "0",
    displayMovement?.currencyCode ?? "",
  ].join(",");
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
