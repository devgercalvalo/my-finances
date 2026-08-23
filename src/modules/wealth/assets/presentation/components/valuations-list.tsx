import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { VALUATION_SOURCE_LABELS, type ValuationSource } from "../../domain/asset-type";
import type { AssetValuationItem } from "../../application/get-asset-detail";

/** Historial de valuaciones (docs/05-ui/assets.md, sección 5), más reciente primero. */
export function ValuationsList({ valuations }: { valuations: AssetValuationItem[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {valuations.map((valuation) => (
        <li
          key={valuation.valuationId}
          className="flex items-center justify-between rounded-md px-1 py-1.5 text-sm"
        >
          <span className="flex flex-col">
            <span>{formatDate(valuation.valuationDate)}</span>
            <span className="text-xs text-(--color-text-secondary)">
              {VALUATION_SOURCE_LABELS[valuation.source as ValuationSource] ??
                valuation.source}
            </span>
          </span>
          <CurrencyAmount
            amount={valuation.value}
            currency={valuation.currencyCode}
            tone="neutral"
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
