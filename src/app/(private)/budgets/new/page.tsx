import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listCategories } from "@/modules/money/categories";
import { flattenCategoryTree } from "@/modules/planning/budgets/presentation/flatten-categories";
import { CreateBudgetForm } from "@/modules/planning/budgets/presentation/components/create-budget-form";

export default async function NewBudgetPage() {
  const user = await requireAuthenticatedUser();
  const categoryTree = await listCategories(user.userId, {
    categoryType: "EXPENSE",
    status: "ACTIVE",
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Nuevo presupuesto</h1>
      <CreateBudgetForm categories={flattenCategoryTree(categoryTree)} />
    </div>
  );
}
