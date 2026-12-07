import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAssets } from "@/modules/wealth/assets";
import { AssetCard } from "@/modules/wealth/assets/presentation/components/asset-card";

/** /wealth/assets — Listado (docs/05-ui/assets.md, sección 3). */
export default async function AssetsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const user = await requireAuthenticatedUser();
  const assets = await listAssets(user.userId, { status: status || "ACTIVE" });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">Activos</h1>
        <Link href="/wealth/assets/new" className={cn(buttonVariants())}>
          + Activo
        </Link>
      </div>

      <form className="flex items-end gap-2" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-xs text-(--color-text-secondary)">
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status || "ACTIVE"}
            className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="ACTIVE">Activos</option>
            <option value="SOLD">Vendidos</option>
            <option value="DISPOSED">Dados de baja</option>
          </select>
        </div>
      </form>

      {assets.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no has registrado activos.
          <br />
          Agrega tus bienes (inmuebles, vehículos, inversiones) para ver tu patrimonio
          completo.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <AssetCard key={asset.assetId} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}
