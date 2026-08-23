import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { MonthlyTrendPoint } from "../../application/get-monthly-trend";
import { formatMonthLabel } from "../format-month-label";

const CHART_HEIGHT_PX = 140;

/**
 * Barras de ingresos/gastos por mes (docs/03-features/trends.md, sección
 * 7), sin librería de gráficas — mismo criterio que las barras de
 * `TopCategoriesSection` del Dashboard: altura vía CSS, sin JavaScript de
 * cliente.
 */
export function MonthlyTrendChart({
  months,
  currency,
}: {
  months: MonthlyTrendPoint[];
  currency: string;
}) {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-4 text-xs text-(--color-text-secondary)">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-(--color-positive)" /> Ingresos
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-sm bg-(--color-negative)" /> Gastos
        </span>
      </div>

      <div
        className="flex items-end gap-3 overflow-x-auto"
        style={{ height: CHART_HEIGHT_PX }}
      >
        {months.map((month) => (
          <div
            key={month.period}
            className="flex h-full flex-1 flex-col justify-end gap-1"
          >
            <div className="flex h-full items-end gap-1">
              <div
                className="w-full rounded-t-sm bg-(--color-positive)"
                style={{
                  height: `${Math.max(2, Math.min(100, month.incomeHeightPercentage))}%`,
                }}
                title={`Ingresos: ${month.income}`}
              />
              <div
                className="w-full rounded-t-sm bg-(--color-negative)"
                style={{
                  height: `${Math.max(2, Math.min(100, month.expenseHeightPercentage))}%`,
                }}
                title={`Gastos: ${month.expense}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-3 overflow-x-auto text-center text-xs text-(--color-text-secondary)">
        {months.map((month) => (
          <span key={month.period} className="flex-1">
            {formatMonthLabel(month.period)}
          </span>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-(--color-text-secondary)">
              <th className="py-1 pr-4 font-medium">Mes</th>
              <th className="py-1 pr-4 font-medium">Ingresos</th>
              <th className="py-1 pr-4 font-medium">Gastos</th>
              <th className="py-1 font-medium">Ahorro</th>
            </tr>
          </thead>
          <tbody>
            {months.map((month) => (
              <tr key={month.period} className="border-t border-(--color-border)">
                <td className="py-1.5 pr-4 whitespace-nowrap capitalize">
                  {formatMonthLabel(month.period)}
                </td>
                <td className="py-1.5 pr-4">
                  <CurrencyAmount
                    amount={month.income}
                    currency={currency}
                    tone="neutral"
                  />
                </td>
                <td className="py-1.5 pr-4">
                  <CurrencyAmount
                    amount={`-${month.expense}`}
                    currency={currency}
                    tone="neutral"
                  />
                </td>
                <td className="py-1.5">
                  <CurrencyAmount amount={month.savings} currency={currency} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
