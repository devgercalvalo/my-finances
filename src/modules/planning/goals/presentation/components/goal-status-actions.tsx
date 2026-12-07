"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { pauseGoalAction } from "../actions/pause-goal-action";
import { reactivateGoalAction } from "../actions/reactivate-goal-action";
import { completeGoalAction } from "../actions/complete-goal-action";
import { cancelGoalAction } from "../actions/cancel-goal-action";

/**
 * Acciones de cambio de estado (docs/05-ui/goals.md, secciones 5 y 7):
 * las opciones visibles dependen del estado actual, y cada cambio exige
 * confirmación explícita.
 */
export function GoalStatusActions({
  goalId,
  status,
}: {
  goalId: string;
  status: string;
}) {
  if (status === "COMPLETED" || status === "CANCELLED") {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "ACTIVE" && (
        <form
          action={pauseGoalAction.bind(null, goalId)}
          onSubmit={(event) => {
            const confirmed = window.confirm(
              "¿Pausar esta meta?\n\nDejará de aparecer entre tus metas activas, pero conservará su progreso. Puedes reactivarla cuando quieras.",
            );
            if (!confirmed) event.preventDefault();
          }}
        >
          <SubmitButton variant="secondary" size="sm">
            Pausar
          </SubmitButton>
        </form>
      )}

      {status === "PAUSED" && (
        <form action={reactivateGoalAction.bind(null, goalId)}>
          <SubmitButton variant="secondary" size="sm">
            Reactivar
          </SubmitButton>
        </form>
      )}

      <form
        action={completeGoalAction.bind(null, goalId)}
        onSubmit={(event) => {
          const confirmed = window.confirm("¿Marcar esta meta como completada?");
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="secondary" size="sm">
          Completar
        </SubmitButton>
      </form>

      <form
        action={cancelGoalAction.bind(null, goalId)}
        onSubmit={(event) => {
          const confirmed = window.confirm(
            "¿Cancelar esta meta?\n\nDejará de formar parte de tu planeación activa, pero conservarás su historial.",
          );
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="destructive" size="sm">
          Cancelar
        </SubmitButton>
      </form>
    </div>
  );
}
