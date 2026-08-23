"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  duplicateBudgetAction,
  type DuplicateBudgetActionState,
} from "../actions/duplicate-budget-action";

const initialState: DuplicateBudgetActionState = { error: null };

/**
 * Duplicar para otro periodo (docs/03-features/budgets.md, caso de uso
 * "Duplicar presupuesto"): copia nombre, categorías, monto y porcentaje
 * de alerta hacia un nuevo mes.
 */
export function DuplicateBudgetForm({ budgetId }: { budgetId: string }) {
  const boundAction = duplicateBudgetAction.bind(null, budgetId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const defaultPeriod = nextMonth.toISOString().slice(0, 7);

  return (
    <form action={formAction} className="flex items-end gap-2">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="duplicate-period"
          className="text-xs text-[--color-text-secondary]"
        >
          Duplicar para
        </label>
        <Input
          id="duplicate-period"
          name="period"
          type="month"
          required
          defaultValue={defaultPeriod}
        />
      </div>
      <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
        {isPending ? "Duplicando…" : "Duplicar"}
      </Button>
      {state.error && (
        <p role="alert" className="text-sm text-[--color-negative]">
          {state.error}
        </p>
      )}
    </form>
  );
}
