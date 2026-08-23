import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getGoalDetail } from "@/modules/planning/goals";
import { listTransactions } from "@/modules/money/transactions";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import {
  GOAL_PRIORITY_LABELS,
  GOAL_STATUS_LABELS,
  type GoalPriority,
  type GoalStatus,
} from "@/modules/planning/goals";
import { EditGoalForm } from "@/modules/planning/goals/presentation/components/edit-goal-form";
import { GoalStatusActions } from "@/modules/planning/goals/presentation/components/goal-status-actions";
import { ContributionsList } from "@/modules/planning/goals/presentation/components/contributions-list";
import { RegisterContributionForm } from "@/modules/planning/goals/presentation/components/register-contribution-form";
import { TransactionSearchForm } from "@/modules/planning/goals/presentation/components/transaction-search-form";

/**
 * /goals/[goalId] — Detalle (docs/05-ui/goals.md, sección 5).
 */
export default async function GoalDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ goalId: string }>;
  searchParams: Promise<{ txSearch?: string }>;
}) {
  const { goalId } = await params;
  const { txSearch } = await searchParams;
  const user = await requireAuthenticatedUser();
  const goal = await getGoalDetail(user.userId, goalId);

  if (!goal) {
    notFound();
  }

  const confirmedTransactions = await listTransactions(
    user.userId,
    { status: "CONFIRMED", search: txSearch || undefined },
    { pageSize: 100 },
  );

  const transactionOptions = confirmedTransactions.data.map((transaction) => {
    const movement = transaction.movements[0];
    return {
      transactionId: transaction.transactionId,
      label: `${formatDate(transaction.operationDate)} · ${transaction.description}${
        movement ? ` · ${movement.amount} ${movement.currencyCode}` : ""
      }`,
    };
  });

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{goal.name}</h1>
          <GoalStatusActions goalId={goal.goalId} status={goal.status} />
        </div>
        <p className="text-sm text-[--color-text-secondary]">
          Prioridad {GOAL_PRIORITY_LABELS[goal.priority as GoalPriority]?.toLowerCase()} ·{" "}
          {GOAL_STATUS_LABELS[goal.status as GoalStatus]}
        </p>

        <div className="mt-3 h-2 w-full rounded-full bg-[--color-border]">
          <div
            className="h-2 rounded-full bg-[--color-positive]"
            style={{ width: `${Math.min(100, Math.max(0, goal.progressPercentage))}%` }}
          />
        </div>
        <p className="mt-1 text-sm text-[--color-text-secondary]">
          {goal.progressPercentage}%
        </p>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">Acumulado</span>
            <CurrencyAmount
              amount={goal.accumulatedAmount}
              currency={goal.currencyCode}
              tone="neutral"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">Objetivo</span>
            <CurrencyAmount
              amount={goal.targetAmount}
              currency={goal.currencyCode}
              tone="neutral"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">
              {goal.daysRemaining >= 0 ? "Faltan" : "Venció hace"}
            </span>
            <span className="text-sm">
              {Math.abs(goal.daysRemaining)} día
              {Math.abs(goal.daysRemaining) === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>

      {goal.status !== "COMPLETED" && goal.status !== "CANCELLED" && (
        <section>
          <h2 className="mb-3 text-lg font-medium">Agregar aportación</h2>
          <div className="mb-3 max-w-md">
            <TransactionSearchForm defaultValue={txSearch} />
          </div>
          <RegisterContributionForm
            goalId={goal.goalId}
            transactions={transactionOptions}
            isFiltered={Boolean(txSearch)}
          />
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-medium">Aportaciones</h2>
        <ContributionsList contributions={goal.contributions} />
      </section>

      {goal.status !== "COMPLETED" && goal.status !== "CANCELLED" && (
        <section>
          <h2 className="mb-3 text-lg font-medium">Editar meta</h2>
          <EditGoalForm goal={goal} />
        </section>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
  });
}
