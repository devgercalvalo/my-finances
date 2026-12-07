import { CreateCategoryForm } from "@/modules/money/categories/presentation/components/create-category-form";

export default async function NewCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ parentCategoryId?: string; categoryType?: string }>;
}) {
  const { parentCategoryId, categoryType } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">
        {parentCategoryId ? "Nueva subcategoría" : "Nueva categoría"}
      </h1>
      <CreateCategoryForm
        defaultCategoryType={categoryType}
        parentCategoryId={parentCategoryId}
      />
    </div>
  );
}
