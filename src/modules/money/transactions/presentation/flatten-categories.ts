import type { CategoryTreeNode } from "@/modules/money/categories";

export type FlatCategoryOption = { categoryId: string; label: string };

/**
 * Aplana el árbol de categorías (máximo 2 niveles, RN-CAT-004) a una
 * lista para `<select>`, indentando las subcategorías bajo su raíz.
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
