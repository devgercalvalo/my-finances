import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getMonthlyComparison } from "@/modules/insights/monthly-comparison";
import { MonthlyComparisonSummary } from "@/modules/insights/monthly-comparison/presentation/components/monthly-comparison-summary";
import { CategoryComparisonSection } from "@/modules/insights/monthly-comparison/presentation/components/category-comparison-section";
import { normalizePeriod } from "@/shared/dates/month-period";

/**
 * /monthly-comparison — Comparativo mensual
 * (docs/03-features/monthly-comparison.md, sección 7).
 */
export default async function MonthlyComparisonPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: rawPeriod } = await searchParams;
  const period = normalizePeriod(rawPeriod);
  const user = await requireAuthenticatedUser();
  const data = await getMonthlyComparison(user.userId, period);

  const hasAnyData =
    data.income.current !== "0.0000" ||
    data.income.previous !== "0.0000" ||
    data.expense.current !== "0.0000" ||
    data.expense.previous !== "0.0000";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Comparativo mensual</h1>
        <p className="text-sm text-(--color-text-secondary)">
          ¿Este mes estoy mejor o peor que el mes pasado?
        </p>
      </div>

      <form className="flex items-end gap-2" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="period" className="text-xs text-(--color-text-secondary)">
            Mes
          </label>
          <Input id="period" name="period" type="month" defaultValue={period} />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Comparar
        </Button>
      </form>

      {!hasAnyData ? (
        <p className="text-sm text-(--color-text-secondary)">
          No encontramos movimientos en este mes ni en el anterior.
          <br />
          Registra tu primer ingreso o gasto para empezar a comparar.
        </p>
      ) : (
        <>
          <MonthlyComparisonSummary
            income={data.income}
            expense={data.expense}
            savings={data.savings}
            currency={data.currency}
          />
          <CategoryComparisonSection
            categories={data.topCategories}
            currency={data.currency}
          />
        </>
      )}
    </div>
  );
}
