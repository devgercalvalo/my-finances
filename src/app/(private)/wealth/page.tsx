import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getNetWorth } from "@/modules/wealth/net-worth";
import { Money } from "@/shared/money/money";

/**
 * /wealth — Vista consolidada de patrimonio (docs/05-ui/liabilities.md,
 * sección 3): patrimonio neto, activos y deudas (tarjetas + pasivos)
 * como una sola cifra, aunque provengan de Money y Wealth.
 */
export default async function WealthPage() {
  const user = await requireAuthenticatedUser();
  const netWorth = await getNetWorth(user.userId);

  const totalDebt = Money.fromDecimalString(
    netWorth.creditCardDebt,
    netWorth.currency,
  ).add(Money.fromDecimalString(netWorth.liabilitiesBalance, netWorth.currency));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Patrimonio</h1>

      <Card>
        <span className="text-sm text-(--color-text-secondary)">Patrimonio neto</span>
        <CurrencyAmount
          amount={netWorth.netWorth}
          currency={netWorth.currency}
          className="block text-3xl"
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="flex flex-col gap-2">
          <span className="text-sm text-(--color-text-secondary)">Activos</span>
          <CurrencyAmount
            amount={netWorth.assetsValue}
            currency={netWorth.currency}
            tone="neutral"
            className="text-2xl"
          />
          <Link
            href="/wealth/assets"
            className="text-sm text-(--color-primary) hover:underline"
          >
            Ver detalle →
          </Link>
        </Card>

        <Card className="flex flex-col gap-2">
          <span className="text-sm text-(--color-text-secondary)">Deudas</span>
          <CurrencyAmount
            amount={totalDebt.toDecimalString()}
            currency={netWorth.currency}
            tone="negative"
            className="text-2xl"
          />
          <Link
            href="/wealth/liabilities"
            className="text-sm text-(--color-primary) hover:underline"
          >
            Ver detalle →
          </Link>
        </Card>
      </div>
    </div>
  );
}
