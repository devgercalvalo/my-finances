import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listCategories, type CategoryTreeNode } from "@/modules/money/categories";
import { listRules } from "@/modules/automation/categorization-rules";
import { CreateRuleForm } from "@/modules/automation/categorization-rules/presentation/components/create-rule-form";
import { RulesList } from "@/modules/automation/categorization-rules/presentation/components/rules-list";

/**
 * /settings/rules — Reglas de categorización automática
 * (docs/03-features/categorization-rules.md, sección 5).
 */
export default async function CategorizationRulesPage() {
  const user = await requireAuthenticatedUser();
  const [rules, categoryTree] = await Promise.all([
    listRules(user.userId),
    listCategories(user.userId, { status: "ACTIVE" }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Reglas de categorización</h1>
        <p className="text-sm text-(--color-text-secondary)">
          Se aplican automáticamente al importar un CSV cuando una fila no trae categoría.
        </p>
      </div>

      <CreateRuleForm categories={flattenCategoryTree(categoryTree)} />

      <RulesList rules={rules} />
    </div>
  );
}

function flattenCategoryTree(
  tree: CategoryTreeNode[],
): { categoryId: string; label: string }[] {
  const options: { categoryId: string; label: string }[] = [];
  for (const node of tree) {
    options.push({
      categoryId: node.categoryId,
      label: `${node.name} (${node.categoryType})`,
    });
    for (const child of node.children) {
      options.push({
        categoryId: child.categoryId,
        label: `— ${child.name} (${child.categoryType})`,
      });
    }
  }
  return options;
}
