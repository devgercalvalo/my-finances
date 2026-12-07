import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listLiabilities } from "@/modules/wealth/liabilities";
import { LiabilityCard } from "@/modules/wealth/liabilities/presentation/components/liability-card";

/** /wealth/liabilities — Listado (docs/05-ui/liabilities.md, sección 4). */
export default async function LiabilitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const user = await requireAuthenticatedUser();
  const liabilitiesList = await listLiabilities(user.userId, {
    status: status || "ACTIVE",
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">Deudas</h1>
        <Link href="/wealth/liabilities/new" className={cn(buttonVariants())}>
          + Deuda
        </Link>
      </div>

      <p className="text-sm text-(--color-text-secondary)">
        La deuda de tus tarjetas de crédito se muestra en Cuentas, no aquí.
      </p>

      {liabilitiesList.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no has registrado deudas.
          <br />
          Agrega tus créditos o préstamos para ver tu patrimonio neto completo.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liabilitiesList.map((liability) => (
            <LiabilityCard key={liability.liabilityId} liability={liability} />
          ))}
        </div>
      )}
    </div>
  );
}
