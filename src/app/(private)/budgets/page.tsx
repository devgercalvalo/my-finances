import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listBudgets } from "@/modules/planning/budgets";
import { BudgetCard } from "@/modules/planning/budgets/presentation/components/budget-card";
import { currentPeriod, normalizePeriod } from "@/shared/dates/month-period";

/**
 * /budgets — Listado (docs/05-ui/budgets.md, sección 3).
 */
export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: rawPeriod } = await searchParams;
  const period = normalizePeriod(rawPeriod);
  const user = await requireAuthenticatedUser();
  const budgets = await listBudgets(user.userId, { period });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">Presupuestos</h1>
        <Link href="/budgets/new" className={cn(buttonVariants())}>
          + Presupuesto
        </Link>
      </div>

      <form className="flex items-end gap-2" method="get">
        <div className="flex flex-col gap-1">
          <label htmlFor="period" className="text-xs text-(--color-text-secondary)">
            Periodo
          </label>
          <Input id="period" name="period" type="month" defaultValue={period} />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Ver
        </Button>
      </form>

      {budgets.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          {period === currentPeriod() ? (
            <>
              Aún no tienes presupuestos.
              <br />
              Crea uno para dar seguimiento a tus categorías de gasto más importantes.
            </>
          ) : (
            "No tienes presupuestos para este periodo."
          )}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard key={budget.budgetId} budget={budget} />
          ))}
        </div>
      )}
    </div>
  );
}
