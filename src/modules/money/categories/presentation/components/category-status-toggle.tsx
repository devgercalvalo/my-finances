"use client";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { setCategoryStatusAction } from "../actions/set-category-status-action";

/**
 * docs/05-ui/categories.md, sección 6: desactivar requiere confirmación
 * explícita. Reactivar no la necesita.
 */
export function CategoryStatusToggle({
  categoryId,
  isInactive,
}: {
  categoryId: string;
  isInactive: boolean;
}) {
  const nextStatus = isInactive ? "ACTIVE" : "INACTIVE";
  const boundAction = setCategoryStatusAction.bind(null, categoryId, nextStatus);

  return (
    <form
      action={boundAction}
      onSubmit={(event) => {
        if (isInactive) return;
        const confirmed = window.confirm(
          "¿Desactivar esta categoría?\n\nNo podrás usarla en nuevos movimientos, pero tus transacciones anteriores conservarán esta clasificación.",
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
      >
        {isInactive ? "Activar" : "Desactivar"}
      </button>
    </form>
  );
}
