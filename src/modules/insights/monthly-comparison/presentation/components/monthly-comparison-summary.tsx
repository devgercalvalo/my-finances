import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import type { ComparisonFigure } from "../../application/get-monthly-comparison";
import { VariationBadge } from "./variation-badge";

/**
 * Resumen comparado (docs/03-features/monthly-comparison.md, sección 7).
 */
export function MonthlyComparisonSummary({
  income,
  expense,
  savings,
  currency,
}: {
  income: ComparisonFigure;
  expense: ComparisonFigure;
  savings: ComparisonFigure;
  currency: string;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Resumen comparado
      </h2>
      <div className="grid grid-cols-3 gap-4">
        <FigureColumn label="Ingresos" figure={income} currency={currency} />
        <FigureColumn
          label="Gastos"
          figure={{
            current: `-${expense.current}`,
            previous: `-${expense.previous}`,
            deltaAmount: expense.deltaAmount,
            variationPercentage: expense.variationPercentage,
          }}
          currency={currency}
          positiveIsGood={false}
        />
        <FigureColumn label="Ahorro" figure={savings} currency={currency} />
      </div>
    </Card>
  );
}

function FigureColumn({
  label,
  figure,
  currency,
  positiveIsGood = true,
}: {
  label: string;
  figure: ComparisonFigure;
  currency: string;
  positiveIsGood?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-(--color-text-secondary)">{label}</span>
      <CurrencyAmount amount={figure.current} currency={currency} className="text-xl" />
      <span className="text-xs text-(--color-text-secondary)">
        Mes anterior:{" "}
        <CurrencyAmount amount={figure.previous} currency={currency} tone="neutral" />
      </span>
      <VariationBadge
        variationPercentage={figure.variationPercentage}
        positiveIsGood={positiveIsGood}
      />
    </div>
  );
}
