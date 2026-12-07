import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import { Stat, StatGrid } from "@/components/data-display/stat";
import type { FinancialState } from "../../application/get-monthly-dashboard";

/**
 * Estado financiero (docs/05-ui/dashboard.md, sección 4). Deuda siempre en
 * color `negative`, nunca se suaviza (principio de honestidad financiera).
 *
 * `netWorth` es un proxy simplificado (suma de saldos de cuentas activas):
 * ver la nota en `get-monthly-dashboard.ts` sobre por qué todavía no usa
 * el endpoint de patrimonio de Wealth (ese módulo no existe aún).
 */
export function FinancialStateSection({ state }: { state: FinancialState }) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Estado financiero
      </h2>
      <StatGrid>
        <Stat label="Balance disponible">
          <CurrencyAmount
            amount={state.availableBalance}
            currency={state.currency}
            className="text-xl"
          />
        </Stat>
        <Stat label="Patrimonio">
          <CurrencyAmount
            amount={state.netWorth}
            currency={state.currency}
            className="text-xl"
          />
        </Stat>
        <Stat label="Deuda">
          <CurrencyAmount
            amount={state.debt}
            currency={state.currency}
            tone="negative"
            className="text-xl"
          />
        </Stat>
      </StatGrid>
    </Card>
  );
}
