import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { BALANCE_SOURCE_LABELS, type BalanceSource } from "../../domain/liability-type";
import type { LiabilityBalanceItem } from "../../application/get-liability-detail";

/** Historial de saldo (docs/05-ui/liabilities.md, sección 6), más reciente primero. */
export function BalanceHistoryList({ history }: { history: LiabilityBalanceItem[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {history.map((entry) => (
        <li
          key={entry.liabilityBalanceId}
          className="flex items-center justify-between rounded-md px-1 py-1.5 text-sm"
        >
          <span className="flex flex-col">
            <span>{formatDate(entry.balanceDate)}</span>
            <span className="text-xs text-[--color-text-secondary]">
              {BALANCE_SOURCE_LABELS[entry.source as BalanceSource] ?? entry.source}
            </span>
          </span>
          <CurrencyAmount
            amount={entry.outstandingBalance}
            currency={entry.currencyCode}
            tone="negative"
          />
        </li>
      ))}
    </ul>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
