import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getBudgetDetail } from "@/modules/planning/budgets";
import { listCategories } from "@/modules/money/categories";
import { flattenCategoryTree } from "@/modules/planning/budgets/presentation/flatten-categories";
import { CurrencyAmount } from "@/components/data-display/currency-amount";
import { EditBudgetForm } from "@/modules/planning/budgets/presentation/components/edit-budget-form";
import { DeactivateBudgetButton } from "@/modules/planning/budgets/presentation/components/deactivate-budget-button";
import { DuplicateBudgetForm } from "@/modules/planning/budgets/presentation/components/duplicate-budget-form";
import { resolveBudgetProgressStatus } from "@/modules/planning/budgets/presentation/components/budget-card";

/**
 * /budgets/[budgetId] — Detalle (docs/05-ui/budgets.md, sección 5).
 */
export default async function BudgetDetailPage({
  params,
}: {
  params: Promise<{ budgetId: string }>;
}) {
  const { budgetId } = await params;
  const user = await requireAuthenticatedUser();
  const budget = await getBudgetDetail(user.userId, budgetId);

  if (!budget) {
    notFound();
  }

  const categoryTree = await listCategories(user.userId, {
    categoryType: "EXPENSE",
    status: "ACTIVE",
  });
  const progressStatus = resolveBudgetProgressStatus(
    budget.consumedPercentage,
    budget.warningPercentage,
  );

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{budget.name}</h1>
          {budget.status === "ACTIVE" && (
            <DeactivateBudgetButton budgetId={budget.budgetId} />
          )}
        </div>
        <p className="text-sm text-[--color-text-secondary]">
          Categorías: {budget.categories.map((category) => category.name).join(", ")}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">Presupuestado</span>
            <CurrencyAmount
              amount={budget.amount}
              currency={budget.currencyCode}
              tone="neutral"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">Gastado</span>
            <CurrencyAmount
              amount={budget.consumedAmount}
              currency={budget.currencyCode}
              tone="neutral"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[--color-text-secondary]">Disponible</span>
            <CurrencyAmount
              amount={budget.availableAmount}
              currency={budget.currencyCode}
            />
          </div>
        </div>

        <div className="mt-3 h-2 w-full rounded-full bg-[--color-border]">
          <div
            className={`h-2 rounded-full ${
              progressStatus === "exceeded"
                ? "bg-[--color-negative]"
                : progressStatus === "warning"
                  ? "bg-[--color-warning]"
                  : "bg-[--color-positive]"
            }`}
            style={{ width: `${Math.min(100, Math.max(0, budget.consumedPercentage))}%` }}
          />
        </div>
        <p className="mt-1 text-sm text-[--color-text-secondary]">
          {budget.consumedPercentage}%{progressStatus === "exceeded" ? " · Excedido" : ""}
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium">Duplicar para otro mes</h2>
        <DuplicateBudgetForm budgetId={budget.budgetId} />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Editar presupuesto</h2>
        <EditBudgetForm budget={budget} categories={flattenCategoryTree(categoryTree)} />
      </section>
    </div>
  );
}
