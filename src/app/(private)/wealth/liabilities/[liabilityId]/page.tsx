import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import {
  getLiabilityDetail,
  LIABILITY_TYPE_LABELS,
  LIABILITY_STATUS_LABELS,
  type LiabilityType,
  type LiabilityStatus,
} from "@/modules/wealth/liabilities";
import { listAssets } from "@/modules/wealth/assets";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { EditLiabilityForm } from "@/modules/wealth/liabilities/presentation/components/edit-liability-form";
import { RegisterBalanceForm } from "@/modules/wealth/liabilities/presentation/components/register-balance-form";
import { BalanceHistoryList } from "@/modules/wealth/liabilities/presentation/components/balance-history-list";
import { LinkAssetForm } from "@/modules/wealth/liabilities/presentation/components/link-asset-form";
import { LiabilityStatusActions } from "@/modules/wealth/liabilities/presentation/components/liability-status-actions";

/** /wealth/liabilities/[liabilityId] — Detalle (docs/05-ui/liabilities.md, sección 6). */
export default async function LiabilityDetailPage({
  params,
}: {
  params: Promise<{ liabilityId: string }>;
}) {
  const { liabilityId } = await params;
  const user = await requireAuthenticatedUser();
  const liability = await getLiabilityDetail(user.userId, liabilityId);

  if (!liability) {
    notFound();
  }

  const assets = await listAssets(user.userId, { status: "ACTIVE" });

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold md:text-3xl">{liability.name}</h1>
          <LiabilityStatusActions
            liabilityId={liability.liabilityId}
            status={liability.status}
          />
        </div>
        <p className="text-sm text-(--color-text-secondary)">
          {LIABILITY_TYPE_LABELS[liability.liabilityType as LiabilityType] ??
            liability.liabilityType}{" "}
          ·{" "}
          {LIABILITY_STATUS_LABELS[liability.status as LiabilityStatus] ??
            liability.status}
          {liability.relatedAssetName
            ? ` · Relacionada con: ${liability.relatedAssetName}`
            : ""}
        </p>

        <div className="mt-4">
          <span className="text-sm text-(--color-text-secondary)">Saldo pendiente</span>
          <CurrencyAmount
            amount={liability.outstandingBalance}
            currency={liability.currencyCode}
            tone="negative"
            className="block text-3xl"
          />
          <span className="text-xs text-(--color-text-secondary)">
            Actualizado: {formatDate(liability.lastBalanceDate)}
          </span>
        </div>
      </div>

      {liability.status === "ACTIVE" && (
        <>
          <section>
            <h2 className="font-display mb-3 text-xl font-medium">
              Actualizar saldo pendiente
            </h2>
            <RegisterBalanceForm liabilityId={liability.liabilityId} />
          </section>

          <section>
            <h2 className="font-display mb-3 text-xl font-medium">Activo relacionado</h2>
            <LinkAssetForm
              liabilityId={liability.liabilityId}
              assets={assets}
              currentAssetId={liability.relatedAssetId}
            />
          </section>
        </>
      )}

      <section>
        <h2 className="font-display mb-3 text-xl font-medium">Historial de saldo</h2>
        <BalanceHistoryList history={liability.balanceHistory} />
      </section>

      {liability.status === "ACTIVE" && (
        <section>
          <h2 className="font-display mb-3 text-xl font-medium">Editar información</h2>
          <EditLiabilityForm liability={liability} />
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
