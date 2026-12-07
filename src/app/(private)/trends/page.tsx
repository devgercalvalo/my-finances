import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import {
  getMonthlyTrend,
  normalizeMonthsCount,
  MONTHS_COUNT_OPTIONS,
} from "@/modules/insights/trends";
import { MonthlyTrendChart } from "@/modules/insights/trends/presentation/components/monthly-trend-chart";
import { normalizePeriod } from "@/shared/dates/month-period";

/**
 * /trends — Tendencias (docs/03-features/trends.md, sección 7).
 */
export default async function TrendsPage({
  searchParams,
}: {
  searchParams: Promise<{ endPeriod?: string; monthsCount?: string }>;
}) {
  const { endPeriod: rawEndPeriod, monthsCount: rawMonthsCount } = await searchParams;
  const endPeriod = normalizePeriod(rawEndPeriod);
  const monthsCount = normalizeMonthsCount(rawMonthsCount);
  const user = await requireAuthenticatedUser();
  const data = await getMonthlyTrend(user.userId, endPeriod, monthsCount);

  const hasAnyData = data.months.some(
    (month) => month.income !== "0.0000" || month.expense !== "0.0000",
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Tendencias</h1>
        <p className="text-sm text-(--color-text-secondary)">
          ¿Cómo ha evolucionado mi dinero en los últimos meses?
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-3" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="endPeriod" className="text-xs text-(--color-text-secondary)">
            Hasta el mes
          </label>
          <Input id="endPeriod" name="endPeriod" type="month" defaultValue={endPeriod} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="monthsCount" className="text-xs text-(--color-text-secondary)">
            Meses a mostrar
          </label>
          <select
            id="monthsCount"
            name="monthsCount"
            defaultValue={monthsCount}
            className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            {MONTHS_COUNT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option} meses
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Ver
        </Button>
      </form>

      {!hasAnyData ? (
        <p className="text-sm text-(--color-text-secondary)">
          No encontramos movimientos en este rango de meses.
          <br />
          Registra tu primer ingreso o gasto para empezar a ver tu tendencia.
        </p>
      ) : (
        <MonthlyTrendChart months={data.months} currency={data.currency} />
      )}
    </div>
  );
}
