import Link from "next/link";
import { cn } from "@/shared/presentation/cn";
import { buttonVariants } from "@/components/ui/button";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listCategories } from "@/modules/money/categories/application/list-categories";
import { CategoryTree } from "@/modules/money/categories/presentation/components/category-tree";

export default async function CategoriesSettingsPage() {
  const user = await requireAuthenticatedUser();
  const [incomeCategories, expenseCategories] = await Promise.all([
    listCategories(user.userId, { categoryType: "INCOME" }),
    listCategories(user.userId, { categoryType: "EXPENSE" }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold md:text-3xl">Categorías</h1>
        <Link href="/settings/categories/new" className={cn(buttonVariants())}>
          + Categoría
        </Link>
      </div>

      <section>
        <h2 className="font-display mb-2 text-xl font-medium">Ingresos</h2>
        <CategoryTree nodes={incomeCategories} categoryType="INCOME" />
      </section>

      <section>
        <h2 className="font-display mb-2 text-xl font-medium">Gastos</h2>
        <CategoryTree nodes={expenseCategories} categoryType="EXPENSE" />
      </section>
    </div>
  );
}
