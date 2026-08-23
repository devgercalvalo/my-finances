import Link from "next/link";
import { Card } from "@/components/ui/card";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { GOAL_PRIORITY_LABELS, type GoalPriority } from "../../domain/goal-type";
import type { GoalListItem } from "../../application/list-goals";

/**
 * Tarjeta de meta con barra de progreso (docs/05-ui/goals.md, sección 3).
 */
export function GoalCard({ goal }: { goal: GoalListItem }) {
  return (
    <Link href={`/goals/${goal.goalId}`}>
      <Card className="flex flex-col gap-2 transition-colors hover:bg-[--color-border]/20">
        <div className="flex items-center justify-between">
          <span className="font-medium">{goal.name}</span>
          <span className="text-xs text-[--color-text-secondary]">
            Prioridad {GOAL_PRIORITY_LABELS[goal.priority as GoalPriority]?.toLowerCase()}
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-[--color-border]">
          <div
            className="h-2 rounded-full bg-[--color-positive]"
            style={{ width: `${Math.min(100, Math.max(0, goal.progressPercentage))}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[--color-text-secondary]">
            {goal.progressPercentage}%
          </span>
          <span className="text-[--color-text-secondary]">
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
      </Card>
    </Link>
  );
}
