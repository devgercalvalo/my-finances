import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getCategory } from "@/modules/money/categories/application/get-category";
import { EditCategoryForm } from "@/modules/money/categories/presentation/components/edit-category-form";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const user = await requireAuthenticatedUser();
  const category = await getCategory(user.userId, categoryId);

  if (!category) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Editar categoría</h1>
      <EditCategoryForm category={category} />
    </div>
  );
}
