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
      className="flex flex-col gap-1 border-b border-(--color-border) px-4 py-3 transition-colors last:border-b-0 hover:bg-(--color-surface) sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{transaction.description}</span>
        <span className="text-xs text-(--color-text-secondary)">
          {[
            transaction.categoryName,
            accountsLabel,
            formatDate(transaction.operationDate),
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      <div className="flex items-center gap-3">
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
