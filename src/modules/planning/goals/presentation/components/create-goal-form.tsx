"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  GOAL_PRIORITIES,
  GOAL_PRIORITY_LABELS,
  GOAL_TYPES,
  GOAL_TYPE_LABELS,
  DEFAULT_GOAL_PRIORITY,
  DEFAULT_GOAL_TYPE,
} from "../../domain/goal-type";
import {
  createGoalAction,
  type CreateGoalActionState,
} from "../actions/create-goal-action";

const initialState: CreateGoalActionState = { error: null };

/** Nueva meta (docs/05-ui/goals.md, sección 4). */
export function CreateGoalForm() {
  const [state, formAction, isPending] = useActionState(createGoalAction, initialState);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input
          id="name"
          name="name"
          required
          maxLength={150}
          placeholder="Fondo de emergencia"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="goalType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="goalType"
          name="goalType"
          defaultValue={DEFAULT_GOAL_TYPE}
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          {GOAL_TYPES.map((type) => (
            <option key={type} value={type}>
              {GOAL_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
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
          placeholder="300000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="targetDate" className="text-sm font-medium">
          Fecha objetivo
        </label>
        <Input id="targetDate" name="targetDate" type="date" required />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="priority" className="text-sm font-medium">
          Prioridad
        </label>
        <select
          id="priority"
          name="priority"
          defaultValue={DEFAULT_GOAL_PRIORITY}
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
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
          Descripción <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="description" name="description" />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
