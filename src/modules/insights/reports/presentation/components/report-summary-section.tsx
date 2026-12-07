import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { Card } from "@/components/ui/card";
import { Stat, StatGrid } from "@/components/data-display/stat";
import type { ReportSummary } from "../../application/get-report";

/**
 * Resumen del rango consultado (docs/05-ui/reports.md, sección 3), igual
 * criterio de signos que `MonthlySummarySection` del Dashboard.
 */
export function ReportSummarySection({ summary }: { summary: ReportSummary }) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Resumen del periodo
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
