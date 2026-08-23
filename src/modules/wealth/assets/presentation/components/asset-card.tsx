import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { ASSET_TYPE_LABELS, type AssetType } from "../../domain/asset-type";
import type { AssetListItem } from "../../application/list-assets";

/** Tarjeta de activo (docs/05-ui/assets.md, sección 3). */
export function AssetCard({ asset }: { asset: AssetListItem }) {
  return (
    <Link href={`/wealth/assets/${asset.assetId}`}>
      <Card className="flex flex-col gap-1 transition-colors hover:bg-[--color-border]/20">
        <span className="font-medium">{asset.name}</span>
        <span className="text-xs text-[--color-text-secondary]">
          {ASSET_TYPE_LABELS[asset.assetType as AssetType] ?? asset.assetType}
        </span>
        <CurrencyAmount
          amount={asset.currentValue}
          currency={asset.currencyCode}
          tone="neutral"
          className="mt-2 text-lg"
        />
      </Card>
    </Link>
  );
}
