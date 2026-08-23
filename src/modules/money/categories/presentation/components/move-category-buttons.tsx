"use client";

import { moveCategoryAction } from "../actions/move-category-action";

/**
 * Flechas "subir/bajar" (docs/05-ui/categories.md, sección 5): alternativa
 * al arrastre para dispositivos táctiles o sin soporte de arrastre.
 */
export function MoveCategoryButtons({
  categoryId,
  siblingIds,
}: {
  categoryId: string;
  siblingIds: string[];
}) {
  const index = siblingIds.indexOf(categoryId);
  const canMoveUp = index > 0;
  const canMoveDown = index !== -1 && index < siblingIds.length - 1;

  return (
    <div className="flex items-center gap-1">
      <form action={moveCategoryAction.bind(null, categoryId, "up", siblingIds)}>
        <button
          type="submit"
          disabled={!canMoveUp}
          aria-label="Subir"
          title="Subir"
          className="rounded px-1 text-(--color-text-secondary) hover:bg-(--color-border)/30 disabled:cursor-not-allowed disabled:opacity-30"
        >
          ↑
        </button>
      </form>
      <form action={moveCategoryAction.bind(null, categoryId, "down", siblingIds)}>
        <button
          type="submit"
          disabled={!canMoveDown}
          aria-label="Bajar"
          title="Bajar"
          className="rounded px-1 text-(--color-text-secondary) hover:bg-(--color-border)/30 disabled:cursor-not-allowed disabled:opacity-30"
        >
          ↓
        </button>
      </form>
    </div>
  );
}
