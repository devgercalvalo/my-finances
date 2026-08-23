import Link from "next/link";
import { cn } from "@/shared/presentation/cn";
import { CategoryStatusToggle } from "./category-status-toggle";
import { MoveCategoryButtons } from "./move-category-buttons";
import type { CategoryTreeNode } from "../../application/list-categories";
import type { CategoryType } from "../../domain/category-type";

export function CategoryTree({
  nodes,
  categoryType,
}: {
  nodes: CategoryTreeNode[];
  categoryType: CategoryType;
}) {
  if (nodes.length === 0) {
    return (
      <p className="text-sm text-[--color-text-secondary]">
        No tienes categorías activas de este tipo.
        <br />
        Crea una categoría para poder clasificar tus movimientos.
      </p>
    );
  }

  const rootIds = nodes.map((node) => node.categoryId);

  return (
    <ul className="flex flex-col gap-1">
      {nodes.map((node) => (
        <CategoryNode
          key={node.categoryId}
          node={node}
          categoryType={categoryType}
          siblingIds={rootIds}
        />
      ))}
    </ul>
  );
}

function CategoryNode({
  node,
  categoryType,
  siblingIds,
}: {
  node: CategoryTreeNode;
  categoryType: CategoryType;
  siblingIds: string[];
}) {
  const isInactive = node.status !== "ACTIVE";
  const childIds = node.children.map((child) => child.categoryId);

  return (
    <li>
      <div className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-[--color-surface]">
        <span
          className={cn(
            "text-sm",
            isInactive && "text-[--color-text-secondary] line-through",
          )}
        >
          {node.name}
        </span>
        <div className="flex items-center gap-3 text-xs">
          <MoveCategoryButtons categoryId={node.categoryId} siblingIds={siblingIds} />
          {!node.parentCategoryId && (
            <Link
              href={`/settings/categories/new?parentCategoryId=${node.categoryId}&categoryType=${categoryType}`}
              className="text-[--color-text-secondary] hover:underline"
            >
              + Subcategoría
            </Link>
          )}
          <Link
            href={`/settings/categories/${node.categoryId}/edit`}
            className="text-[--color-text-secondary] hover:underline"
          >
            Editar
          </Link>
          <CategoryStatusToggle categoryId={node.categoryId} isInactive={isInactive} />
        </div>
      </div>

      {node.children.length > 0 && (
        <ul className="ml-4 flex flex-col gap-1 border-l border-[--color-border] pl-2">
          {node.children.map((child) => (
            <CategoryNode
              key={child.categoryId}
              node={child}
              categoryType={categoryType}
              siblingIds={childIds}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
