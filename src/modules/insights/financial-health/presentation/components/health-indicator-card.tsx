import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { cn } from "@/shared/presentation/cn";

const TONE_CLASSES = {
  positive: "text-(--color-positive)",
  warning: "text-(--color-warning)",
  negative: "text-(--color-negative)",
} as const;

/**
 * Un indicador de salud financiera (fondo de emergencia o endeudamiento),
 * docs/03-features/financial-health.md, sección 8.
 */
export function HealthIndicatorCard({
  title,
  months,
  levelLabel,
  tone,
  detailLabel,
  detailAmount,
  currency,
  explanation,
}: {
  title: string;
  months: number | null;
  levelLabel: string | null;
  tone: "positive" | "warning" | "negative" | null;
  detailLabel: string;
  detailAmount: string;
  currency: string;
  explanation: string;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">{title}</h2>

      {months === null ? (
        <p className="text-sm text-(--color-text-secondary)">
          Sin datos suficientes de los últimos 3 meses para calcular este indicador.
        </p>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl tabular-nums">{months}</span>
            <span className="text-sm text-(--color-text-secondary)">meses</span>
            {levelLabel && tone && (
              <span className={cn("text-sm font-medium", TONE_CLASSES[tone])}>
                {levelLabel}
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-(--color-text-secondary)">
            {detailLabel}:{" "}
            <CurrencyAmount amount={detailAmount} currency={currency} tone="neutral" />
          </p>
        </>
      )}

      <p className="mt-3 text-xs text-(--color-text-secondary)">{explanation}</p>
    </Card>
  );
}
