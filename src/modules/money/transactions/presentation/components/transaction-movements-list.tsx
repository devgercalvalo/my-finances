import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { TransactionMovementItem } from "../../application/support/load-movements";

const NEUTRAL_TONE_TYPES = new Set(["TRANSFER", "CREDIT_CARD_PAYMENT"]);

/**
 * Lista los movimientos de una transacción (docs/05-ui/transactions.md,
 * sección 8). Para transferencias y pagos de tarjeta se muestran ambos
 * movimientos con su cuenta e importe.
 */
export function TransactionMovementsList({
  movements,
  transactionType,
}: {
  movements: TransactionMovementItem[];
  transactionType: string;
}) {
  const tone = NEUTRAL_TONE_TYPES.has(transactionType) ? "neutral" : "auto";

  return (
    <ul className="flex flex-col gap-2">
      {movements.map((movement) => (
        <li
          key={movement.movementId}
          className="flex items-center justify-between rounded-md border border-(--color-border) px-3 py-2"
        >
          <span className="text-sm">{movement.accountName}</span>
          <CurrencyAmount
            amount={movement.amount}
            currency={movement.currencyCode}
            tone={tone}
          />
        </li>
      ))}
    </ul>
  );
}
