import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { LiabilityListItem } from "../../application/list-liabilities";

/** Tarjeta de pasivo (docs/05-ui/liabilities.md, sección 4). */
export function LiabilityCard({ liability }: { liability: LiabilityListItem }) {
  return (
    <Link href={`/wealth/liabilities/${liability.liabilityId}`}>
      <Card className="flex flex-col gap-1 transition-colors hover:bg-(--color-border)/20">
        <span className="font-medium">{liability.name}</span>
        {liability.relatedAssetName && (
          <span className="text-xs text-(--color-text-secondary)">
            Relacionada con: {liability.relatedAssetName}
          </span>
        )}
        <CurrencyAmount
          amount={liability.outstandingBalance}
          currency={liability.currencyCode}
          tone="negative"
          className="mt-2 text-lg"
        />
        <span className="text-xs text-(--color-text-secondary)">pendientes</span>
      </Card>
    </Link>
  );
}
