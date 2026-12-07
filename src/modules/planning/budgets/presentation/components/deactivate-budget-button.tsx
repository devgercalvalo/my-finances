"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { deactivateBudgetAction } from "../actions/deactivate-budget-action";

/**
 * docs/05-ui/budgets.md, sección 6: desactivar requiere confirmación
 * explícita, igual que archivar una cuenta o desactivar una categoría.
 */
export function DeactivateBudgetButton({ budgetId }: { budgetId: string }) {
  const boundAction = deactivateBudgetAction.bind(null, budgetId);

  return (
    <form
      action={boundAction}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "¿Desactivar este presupuesto?\n\nDejará de calcular tu consumo mensual, pero conservarás su historial.",
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <SubmitButton variant="destructive" size="sm">
        Desactivar
      </SubmitButton>
    </form>
  );
}
