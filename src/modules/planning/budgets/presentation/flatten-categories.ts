import type { CategoryTreeNode } from "@/modules/money/categories";

export type FlatCategoryOption = { categoryId: string; label: string };

/**
 * Aplana el árbol de categorías (máximo 2 niveles, RN-CAT-004) a una
 * lista para el selector de categorías del formulario de presupuesto,
 * indentando las subcategorías bajo su raíz. Misma idea que
 * `@/modules/money/transactions/presentation/flatten-categories`, pero no
 * se reutiliza directamente porque es un detalle de presentación interno
 * de otro módulo (docs/02-architecture/folder-structure.md, sección 30).
 */
export function flattenCategoryTree(tree: CategoryTreeNode[]): FlatCategoryOption[] {
  const options: FlatCategoryOption[] = [];

  for (const node of tree) {
    options.push({ categoryId: node.categoryId, label: node.name });
    for (const child of node.children) {
      options.push({ categoryId: child.categoryId, label: `— ${child.name}` });
    }
  }

  return options;
}
