import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import type { GoalListItem } from "@/modules/planning/goals";

const MAX_VISIBLE = 4;

/**
 * Metas (docs/03-features/dashboard.md, sección 12; docs/05-ui/dashboard.md,
 * sección 8): tarjetas compactas de metas activas, máximo 3-4 visibles.
 */
export function GoalsSection({ goals }: { goals: GoalListItem[] }) {
  const visibleGoals = goals.slice(0, MAX_VISIBLE);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-[--color-text-secondary]">Metas</h2>
        <Link
          href="/goals"
          className="text-xs text-[--color-text-secondary] hover:underline"
        >
          Ver todas →
        </Link>
      </div>
      {visibleGoals.length === 0 ? (
        <p className="text-sm text-[--color-text-secondary]">
          Aún no tienes metas financieras. Crea una para empezar a dar seguimiento a un
          objetivo, como un fondo de emergencia o un viaje.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visibleGoals.map((goal) => (
            <li key={goal.goalId}>
              <Link href={`/goals/${goal.goalId}`} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{goal.name}</span>
                  <span>
                    <CurrencyAmount
                      amount={goal.accumulatedAmount}
                      currency={goal.currencyCode}
                      tone="neutral"
                    />{" "}
                    /{" "}
                    <CurrencyAmount
                      amount={goal.targetAmount}
                      currency={goal.currencyCode}
                      tone="neutral"
                    />
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[--color-border]">
                  <div
                    className="h-1.5 rounded-full bg-[--color-positive]"
                    style={{
                      width: `${Math.min(100, Math.max(0, goal.progressPercentage))}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-[--color-text-secondary]">
                  {goal.progressPercentage}%
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
