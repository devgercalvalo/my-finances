"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/ui/spinner";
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
        <ArrowButton label="Subir" symbol="↑" disabled={!canMoveUp} />
      </form>
      <form action={moveCategoryAction.bind(null, categoryId, "down", siblingIds)}>
        <ArrowButton label="Bajar" symbol="↓" disabled={!canMoveDown} />
      </form>
    </div>
  );
}

/** Muestra el spinner en lugar de la flecha mientras su formulario se envía. */
function ArrowButton({
  label,
  symbol,
  disabled,
}: {
  label: string;
  symbol: string;
  disabled: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled}
      // Mientras se envía no se deshabilita (el spinner se vería al 30 % de
      // opacidad), pero sí se bloquean los clics para no mover dos veces.
      aria-busy={pending || undefined}
      aria-label={label}
      title={label}
      className="inline-flex min-w-5 justify-center rounded px-1 text-(--color-text-secondary) hover:bg-(--color-border)/30 disabled:cursor-not-allowed disabled:opacity-30 aria-busy:pointer-events-none"
    >
      {pending ? <Spinner className="size-3" /> : symbol}
    </button>
  );
}
