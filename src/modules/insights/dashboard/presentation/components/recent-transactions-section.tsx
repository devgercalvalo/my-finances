import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { TransactionListItem } from "@/modules/money/transactions";

const NEUTRAL_TONE_TYPES = new Set(["TRANSFER", "CREDIT_CARD_PAYMENT"]);

/**
 * Últimos movimientos (docs/03-features/dashboard.md, sección 13;
 * docs/05-ui/dashboard.md, sección 9), con acceso a "Ver todo" hacia
 * Movimientos.
 */
export function RecentTransactionsSection({
  transactions,
}: {
  transactions: TransactionListItem[];
}) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-(--color-text-secondary)">
          Últimos movimientos
        </h2>
        <Link
          href="/transactions"
          className="text-xs text-(--color-text-secondary) hover:underline"
        >
          Ver todo →
        </Link>
      </div>
      {transactions.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no has registrado movimientos. Registra tu primer ingreso o gasto para
          comenzar a ver tu historial financiero.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {transactions.map((transaction) => {
            const accountsLabel = transaction.movements
              .map((movement) => movement.accountName)
              .join(" → ");
            const displayMovement =
              transaction.movements.find((movement) => Number(movement.amount) > 0) ??
              transaction.movements[0];
            const tone = NEUTRAL_TONE_TYPES.has(transaction.transactionType)
              ? "neutral"
              : "auto";

            return (
              <li key={transaction.transactionId}>
                <Link
                  href={`/transactions/${transaction.transactionId}`}
                  className="flex items-center justify-between rounded-md px-1 py-1.5 text-sm transition-colors hover:bg-(--color-border)/20"
                >
                  <span className="flex flex-col">
                    <span>{transaction.description}</span>
                    <span className="text-xs text-(--color-text-secondary)">
                      {accountsLabel}
                    </span>
                  </span>
                  {displayMovement && (
                    <CurrencyAmount
                      amount={displayMovement.amount}
                      currency={displayMovement.currencyCode}
                      tone={tone}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
