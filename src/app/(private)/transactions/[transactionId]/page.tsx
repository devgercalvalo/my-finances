import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import {
  TRANSACTION_STATUS_LABELS,
  TRANSACTION_TYPE_LABELS,
  getTransactionDetail,
  type TransactionStatus,
  type TransactionType,
} from "@/modules/money/transactions";
import { TransactionMovementsList } from "@/modules/money/transactions/presentation/components/transaction-movements-list";
import { ReverseTransactionButton } from "@/modules/money/transactions/presentation/components/reverse-transaction-button";

/**
 * /transactions/[transactionId] — Detalle (docs/05-ui/transactions.md,
 * sección 8; CA-TXN-006 y CA-TXN-009: solo visible para su propietario).
 */
export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ transactionId: string }>;
}) {
  const { transactionId } = await params;
  const user = await requireAuthenticatedUser();
  const transaction = await getTransactionDetail(user.userId, transactionId);

  if (!transaction) {
    notFound();
  }

  return (
    <div className="flex max-w-lg flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">
            {transaction.description}
          </h1>
          <p className="text-sm text-(--color-text-secondary)">
            {[
              TRANSACTION_TYPE_LABELS[transaction.transactionType as TransactionType] ??
                transaction.transactionType,
              transaction.categoryName,
              formatDate(transaction.operationDate),
              TRANSACTION_STATUS_LABELS[transaction.status as TransactionStatus] ??
                transaction.status,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {transaction.status === "CONFIRMED" && (
          <ReverseTransactionButton transactionId={transaction.transactionId} />
        )}
      </div>

      <TransactionMovementsList
        movements={transaction.movements}
        transactionType={transaction.transactionType}
      />

      {transaction.notes && (
        <p className="text-sm text-(--color-text-secondary)">{transaction.notes}</p>
      )}

      {transaction.reversedTransactionId && (
        <Link
          href={`/transactions/${transaction.reversedTransactionId}`}
          className="text-sm text-(--color-text-secondary) hover:underline"
        >
          Ver transacción original →
        </Link>
      )}

      {transaction.reversalTransactionId && (
        <Link
          href={`/transactions/${transaction.reversalTransactionId}`}
          className="text-sm text-(--color-text-secondary) hover:underline"
        >
          Ver reversa →
        </Link>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
