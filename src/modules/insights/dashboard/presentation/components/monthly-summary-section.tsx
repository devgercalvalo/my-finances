import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import { Stat, StatGrid } from "@/components/data-display/stat";
import type { MonthlySummary } from "../../application/get-monthly-dashboard";

/**
 * Resumen del mes (docs/05-ui/dashboard.md, sección 3): Ingresos en
 * `positive`, Gastos en `negative`, Ahorro en `positive` si es mayor a
 * cero (aquí, `auto` ya resuelve ese signo).
 */
export function MonthlySummarySection({ summary }: { summary: MonthlySummary }) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Resumen del mes
      </h2>
      <StatGrid>
        <SummaryFigure
          label="Ingresos"
          amount={summary.income}
          currency={summary.currency}
        />
        <SummaryFigure
          label="Gastos"
          amount={`-${summary.expense}`}
          currency={summary.currency}
        />
        <SummaryFigure
          label="Ahorro"
          amount={summary.savings}
          currency={summary.currency}
        />
      </StatGrid>
    </Card>
  );
}

function SummaryFigure({
  label,
  amount,
  currency,
}: {
  label: string;
  amount: string;
  currency: string;
}) {
  return (
    <Stat label={label}>
      <CurrencyAmount amount={amount} currency={currency} className="text-xl" />
    </Stat>
  );
}
