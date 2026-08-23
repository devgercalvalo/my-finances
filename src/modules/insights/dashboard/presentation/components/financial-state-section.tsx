import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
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
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-(--color-text-secondary)">
            Balance disponible
          </span>
          <CurrencyAmount
            amount={state.availableBalance}
            currency={state.currency}
            className="text-xl"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-(--color-text-secondary)">Patrimonio</span>
          <CurrencyAmount
            amount={state.netWorth}
            currency={state.currency}
            className="text-xl"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-(--color-text-secondary)">Deuda</span>
          <CurrencyAmount
            amount={state.debt}
            currency={state.currency}
            tone="negative"
            className="text-xl"
          />
        </div>
      </div>
    </Card>
  );
}
