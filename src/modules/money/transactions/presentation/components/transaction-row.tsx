import Link from "next/link";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import {
  TRANSACTION_STATUS_LABELS,
  type TransactionStatus,
} from "../../domain/transaction-type";
import type { TransactionListItem } from "../../application/list-transactions";

const NEUTRAL_TONE_TYPES = new Set(["TRANSFER", "CREDIT_CARD_PAYMENT"]);

/**
 * Una fila del historial (docs/05-ui/transactions.md, sección 3). El
 * color siempre acompaña texto/signo, nunca es la única señal (sección 12).
 */
export function TransactionRow({ transaction }: { transaction: TransactionListItem }) {
  const accountsLabel = transaction.movements
    .map((movement) => movement.accountName)
    .join(" → ");
  const displayMovement =
    transaction.movements.find((movement) => Number(movement.amount) > 0) ??
    transaction.movements[0];
  const tone = NEUTRAL_TONE_TYPES.has(transaction.transactionType) ? "neutral" : "auto";

  return (
    <Link
      href={`/transactions/${transaction.transactionId}`}
      className="flex items-center justify-between gap-3 border-b border-(--color-border) px-4 py-3 transition-colors last:border-b-0 hover:bg-(--color-surface)"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-medium">{transaction.description}</span>
        <span className="truncate text-xs text-(--color-text-secondary)">
          {/* La fecha va primero: si la línea se recorta en pantallas
              angostas, se pierde la cuenta, no la fecha. */}
          {[
            formatDate(transaction.operationDate),
            transaction.categoryName,
            accountsLabel,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        {transaction.status !== "CONFIRMED" && (
          <span className="text-xs text-(--color-text-secondary)">
            {TRANSACTION_STATUS_LABELS[transaction.status as TransactionStatus] ??
              transaction.status}
          </span>
        )}
        {displayMovement && (
          <CurrencyAmount
            amount={displayMovement.amount}
            currency={displayMovement.currencyCode}
            tone={tone}
          />
        )}
      </div>
    </Link>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
  });
}
