import { notFound } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getAccountCashFlow } from "@/modules/money/accounts";
import { TRANSACTION_TYPE_LABELS } from "@/modules/money/transactions";
import { currentPeriod, periodToDateRange } from "@/shared/dates/month-period";

const NEUTRAL_TONE_TYPES = new Set(["TRANSFER", "CREDIT_CARD_PAYMENT"]);

/**
 * /accounts/[accountId]/cash-flow — Flujo de efectivo
 * (docs/03-features/cash-flow.md, sección 3).
 */
export default async function AccountCashFlowPage({
  params,
  searchParams,
}: {
  params: Promise<{ accountId: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { accountId } = await params;
  const { from: rawFrom, to: rawTo } = await searchParams;
  const user = await requireAuthenticatedUser();

  const defaultRange = periodToDateRange(currentPeriod());
  const from = rawFrom || defaultRange.from;
  const to = rawTo || defaultRange.to;

  const result = await getAccountCashFlow(user.userId, accountId, from, to);
  if (!result.ok) {
    notFound();
  }

  const cashFlow = result.value;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/accounts/${accountId}`}
          className="text-xs text-(--color-text-secondary) hover:underline"
        >
          ← {cashFlow.accountName}
        </Link>
        <h1 className="text-2xl font-semibold md:text-3xl">Flujo de efectivo</h1>
        <p className="text-sm text-(--color-text-secondary)">
          ¿Cómo llegó mi saldo a ser lo que es hoy, movimiento por movimiento?
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-2" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="from" className="text-xs text-(--color-text-secondary)">
            Desde
          </label>
          <Input id="from" name="from" type="date" defaultValue={from} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="to" className="text-xs text-(--color-text-secondary)">
            Hasta
          </label>
          <Input id="to" name="to" type="date" defaultValue={to} />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Consultar
        </Button>
      </form>

      {cashFlow.entries.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          No encontramos movimientos en este rango de fechas para esta cuenta.
          <br />
          Intenta ampliar el periodo seleccionado.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-(--color-border)">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-(--color-border) text-left text-xs text-(--color-text-secondary)">
                <th className="px-4 py-2 font-medium">Fecha</th>
                <th className="px-4 py-2 font-medium">Descripción</th>
                <th className="px-4 py-2 font-medium">Tipo</th>
                <th className="px-4 py-2 text-right font-medium">Monto</th>
                <th className="px-4 py-2 text-right font-medium">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cashFlow.entries.map((entry) => {
                const tone = NEUTRAL_TONE_TYPES.has(entry.transactionType)
                  ? "neutral"
                  : "auto";
                return (
                  <tr
                    key={entry.movementId}
                    className="border-b border-(--color-border) last:border-b-0"
                  >
                    <td className="px-4 py-2 whitespace-nowrap">
                      {formatDate(entry.operationDate)}
                    </td>
                    <td className="px-4 py-2">
                      <Link
                        href={`/transactions/${entry.transactionId}`}
                        className="hover:underline"
                      >
                        {entry.description}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-xs text-(--color-text-secondary)">
                      {TRANSACTION_TYPE_LABELS[
                        entry.transactionType as keyof typeof TRANSACTION_TYPE_LABELS
                      ] ?? entry.transactionType}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <CurrencyAmount
                        amount={entry.amount}
                        currency={cashFlow.currencyCode}
                        tone={tone}
                      />
                    </td>
                    <td className="px-4 py-2 text-right">
                      <CurrencyAmount
                        amount={entry.runningBalance}
                        currency={cashFlow.currencyCode}
                        tone="neutral"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
