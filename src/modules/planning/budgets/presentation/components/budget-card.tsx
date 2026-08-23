import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { BudgetListItem } from "../../application/list-budgets";

export type BudgetProgressStatus = "normal" | "warning" | "exceeded";

/** docs/03-features/budgets.md, sección 14; docs/05-ui/budgets.md, sección 3. */
export function resolveBudgetProgressStatus(
  consumedPercentage: number,
  warningPercentage: number,
): BudgetProgressStatus {
  if (consumedPercentage >= 100) return "exceeded";
  if (consumedPercentage >= warningPercentage) return "warning";
  return "normal";
}

const STATUS_BAR_COLOR: Record<BudgetProgressStatus, string> = {
  normal: "bg-[--color-positive]",
  warning: "bg-[--color-warning]",
  exceeded: "bg-[--color-negative]",
};

const STATUS_TEXT_COLOR: Record<BudgetProgressStatus, string> = {
  normal: "text-[--color-text-secondary]",
  warning: "text-[--color-warning]",
  exceeded: "text-[--color-negative]",
};

/**
 * Tarjeta de presupuesto con barra de progreso (docs/05-ui/budgets.md,
 * sección 3). El porcentaje siempre se muestra como texto, nunca solo
 * como barra (accesibilidad, sección 9).
 */
export function BudgetCard({ budget }: { budget: BudgetListItem }) {
  const progressStatus = resolveBudgetProgressStatus(
    budget.consumedPercentage,
    budget.warningPercentage,
  );
  const categoryNames = budget.categories.map((category) => category.name).join(", ");

  return (
    <Link href={`/budgets/${budget.budgetId}`}>
      <Card className="flex flex-col gap-2 transition-colors hover:bg-[--color-border]/20">
        <div className="flex items-center justify-between">
          <span className="font-medium">{budget.name}</span>
          {progressStatus === "exceeded" && (
            <span className="text-xs font-medium text-[--color-negative]">Excedido</span>
          )}
        </div>
        {categoryNames && (
          <span className="text-xs text-[--color-text-secondary]">{categoryNames}</span>
        )}

        <div className="h-2 w-full rounded-full bg-[--color-border]">
          <div
            className={`h-2 rounded-full ${STATUS_BAR_COLOR[progressStatus]}`}
            style={{ width: `${Math.min(100, Math.max(0, budget.consumedPercentage))}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className={STATUS_TEXT_COLOR[progressStatus]}>
            {budget.consumedPercentage}%
          </span>
          <span className="text-[--color-text-secondary]">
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
      </Card>
    </Link>
  );
}
