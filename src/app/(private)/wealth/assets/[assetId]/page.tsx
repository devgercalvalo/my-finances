import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import {
  getAssetDetail,
  ASSET_TYPE_LABELS,
  ASSET_STATUS_LABELS,
  type AssetType,
  type AssetStatus,
} from "@/modules/wealth/assets";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { EditAssetForm } from "@/modules/wealth/assets/presentation/components/edit-asset-form";
import { RegisterValuationForm } from "@/modules/wealth/assets/presentation/components/register-valuation-form";
import { ValuationsList } from "@/modules/wealth/assets/presentation/components/valuations-list";
import { AssetStatusActions } from "@/modules/wealth/assets/presentation/components/asset-status-actions";

/** /wealth/assets/[assetId] — Detalle (docs/05-ui/assets.md, sección 5). */
export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ assetId: string }>;
}) {
  const { assetId } = await params;
  const user = await requireAuthenticatedUser();
  const asset = await getAssetDetail(user.userId, assetId);

  if (!asset) {
    notFound();
  }

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold md:text-3xl">{asset.name}</h1>
          <AssetStatusActions assetId={asset.assetId} status={asset.status} />
        </div>
        <p className="text-sm text-(--color-text-secondary)">
          {ASSET_TYPE_LABELS[asset.assetType as AssetType] ?? asset.assetType} ·{" "}
          {ASSET_STATUS_LABELS[asset.status as AssetStatus] ?? asset.status}
        </p>

        <div className="mt-4">
          <span className="text-sm text-(--color-text-secondary)">Valor actual</span>
          <CurrencyAmount
            amount={asset.currentValue}
            currency={asset.currencyCode}
            tone="neutral"
            className="block text-3xl"
          />
          <span className="text-xs text-(--color-text-secondary)">
            Última valuación: {formatDate(asset.lastValuationDate)}
          </span>
        </div>
      </div>

      {asset.status === "ACTIVE" && (
        <section>
          <h2 className="font-display mb-3 text-xl font-medium">Nueva valuación</h2>
          <RegisterValuationForm assetId={asset.assetId} />
        </section>
      )}

      <section>
        <h2 className="font-display mb-3 text-xl font-medium">
          Historial de valuaciones
        </h2>
        <ValuationsList valuations={asset.valuations} />
      </section>

      {asset.status === "ACTIVE" && (
        <section>
          <h2 className="font-display mb-3 text-xl font-medium">Editar información</h2>
          <EditAssetForm asset={asset} />
        </section>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
