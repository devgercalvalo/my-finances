"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_WARNING_PERCENTAGE } from "../../domain/budget-status";
import {
  createBudgetAction,
  type CreateBudgetActionState,
} from "../actions/create-budget-action";
import type { FlatCategoryOption } from "../flatten-categories";

const initialState: CreateBudgetActionState = { error: null };

/**
 * Nuevo presupuesto (docs/05-ui/budgets.md, sección 4). El selector de
 * categorías solo lista categorías EXPENSE activas (RN-BUD-002); se
 * modela como checkboxes porque un presupuesto puede tener varias.
 */
export function CreateBudgetForm({ categories }: { categories: FlatCategoryOption[] }) {
  const [state, formAction, isPending] = useActionState(createBudgetAction, initialState);
  const currentPeriod = new Date().toISOString().slice(0, 7);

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
          placeholder="Alimentación"
        />
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium">Categorías</legend>
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-md border border-[--color-border] p-2">
          {categories.length === 0 ? (
            <p className="text-sm text-[--color-text-secondary]">
              No tienes categorías de gasto activas todavía.
            </p>
          ) : (
            categories.map((category) => (
              <label
                key={category.categoryId}
                className="flex items-center gap-2 text-sm"
              >
                <input type="checkbox" name="categoryIds" value={category.categoryId} />
                {category.label}
              </label>
            ))
          )}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="period" className="text-sm font-medium">
          Periodo
        </label>
        <Input
          id="period"
          name="period"
          type="month"
          required
          defaultValue={currentPeriod}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="amount" className="text-sm font-medium">
          Monto
        </label>
        <Input
          id="amount"
          name="amount"
          required
          inputMode="decimal"
          placeholder="8000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="warningPercentage" className="text-sm font-medium">
          Alerta en (%)
        </label>
        <Input
          id="warningPercentage"
          name="warningPercentage"
          type="number"
          min={1}
          max={100}
          required
          defaultValue={DEFAULT_WARNING_PERCENTAGE}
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
