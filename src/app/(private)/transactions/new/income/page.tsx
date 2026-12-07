import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { listCategories } from "@/modules/money/categories";
import { flattenCategoryTree } from "@/modules/money/transactions/presentation/flatten-categories";
import { RegisterIncomeForm } from "@/modules/money/transactions/presentation/components/register-income-form";

export default async function RegisterIncomePage() {
  const user = await requireAuthenticatedUser();
  const [accounts, categoryTree] = await Promise.all([
    listAccounts(user.userId, { status: "ACTIVE" }),
    listCategories(user.userId, { categoryType: "INCOME", status: "ACTIVE" }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Registrar ingreso</h1>
      <RegisterIncomeForm
        accounts={accounts}
        categories={flattenCategoryTree(categoryTree)}
      />
    </div>
  );
}
