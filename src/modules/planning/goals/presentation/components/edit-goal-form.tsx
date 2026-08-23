"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GOAL_PRIORITIES, GOAL_PRIORITY_LABELS } from "../../domain/goal-type";
import type { GoalDetail } from "../../application/get-goal-detail";
import {
  updateGoalAction,
  type UpdateGoalActionState,
} from "../actions/update-goal-action";

const initialState: UpdateGoalActionState = { error: null };

/**
 * Editar meta (docs/04-api/goals.md, sección 5). No permite cambiar el
 * tipo ni la moneda (no están en la lista de campos editables).
 */
export function EditGoalForm({ goal }: { goal: GoalDetail }) {
  const boundAction = updateGoalAction.bind(null, goal.goalId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input id="name" name="name" required maxLength={150} defaultValue={goal.name} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="targetAmount" className="text-sm font-medium">
          Monto objetivo
        </label>
        <Input
          id="targetAmount"
          name="targetAmount"
          required
          inputMode="decimal"
          defaultValue={Number(goal.targetAmount).toString()}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="targetDate" className="text-sm font-medium">
          Fecha objetivo
        </label>
        <Input
          id="targetDate"
          name="targetDate"
          type="date"
          required
          defaultValue={goal.targetDate}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="priority" className="text-sm font-medium">
          Prioridad
        </label>
        <select
          id="priority"
          name="priority"
          defaultValue={goal.priority}
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          {GOAL_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {GOAL_PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="description"
          name="description"
          defaultValue={goal.description ?? ""}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-[--color-negative]">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
