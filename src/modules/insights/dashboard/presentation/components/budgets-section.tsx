import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { BudgetListItem } from "@/modules/planning/budgets";

type ProgressStatus = "normal" | "warning" | "exceeded";

function resolveStatus(
  consumedPercentage: number,
  warningPercentage: number,
): ProgressStatus {
  if (consumedPercentage >= 100) return "exceeded";
  if (consumedPercentage >= warningPercentage) return "warning";
  return "normal";
}

const BAR_COLOR: Record<ProgressStatus, string> = {
  normal: "bg-(--color-positive)",
  warning: "bg-(--color-warning)",
  exceeded: "bg-(--color-negative)",
};

/**
 * Presupuestos (docs/03-features/dashboard.md, sección 11;
 * docs/05-ui/dashboard.md, sección 7): tarjetas compactas de los
 * presupuestos activos del mes, priorizando los más cerca de su límite o
 * ya excedidos (orden ya resuelto por `getDashboard`).
 */
export function BudgetsSection({ budgets }: { budgets: BudgetListItem[] }) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-(--color-text-secondary)">
          Presupuestos
        </h2>
        <Link
          href="/budgets"
          className="text-xs text-(--color-text-secondary) hover:underline"
        >
          Ver todo →
        </Link>
      </div>
      {budgets.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          Aún no tienes presupuestos. Crea uno para dar seguimiento a tus categorías de
          gasto más importantes.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {budgets.map((budget) => {
            const status = resolveStatus(
              budget.consumedPercentage,
              budget.warningPercentage,
            );
            return (
              <li key={budget.budgetId}>
                <Link
                  href={`/budgets/${budget.budgetId}`}
                  className="flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span>{budget.name}</span>
                    <span>
                      <CurrencyAmount
                        amount={budget.consumedAmount}
                        currency={budget.currencyCode}
                        tone="neutral"
                      />{" "}
                      /{" "}
                      <CurrencyAmount
                        amount={budget.amount}
                        currency={budget.currencyCode}
                        tone="neutral"
                      />
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-(--color-border)">
                    <div
                      className={`h-1.5 rounded-full ${BAR_COLOR[status]}`}
                      style={{
                        width: `${Math.min(100, Math.max(0, budget.consumedPercentage))}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-(--color-text-secondary)">
                    {budget.consumedPercentage}%
                    {status === "exceeded" ? " · Excedido" : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
