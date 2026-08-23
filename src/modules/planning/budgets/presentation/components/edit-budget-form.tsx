"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BudgetDetail } from "../../application/get-budget-detail";
import {
  updateBudgetAction,
  type UpdateBudgetActionState,
} from "../actions/update-budget-action";
import type { FlatCategoryOption } from "../flatten-categories";

const initialState: UpdateBudgetActionState = { error: null };

/**
 * Editar presupuesto (docs/04-api/budgets.md, sección 6). No permite
 * cambiar el periodo — para eso existe "Duplicar" (RN-BUD-007: editar no
 * altera transacciones ni consumo histórico de otros periodos).
 */
export function EditBudgetForm({
  budget,
  categories,
}: {
  budget: BudgetDetail;
  categories: FlatCategoryOption[];
}) {
  const boundAction = updateBudgetAction.bind(null, budget.budgetId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const selectedIds = new Set(budget.categories.map((category) => category.categoryId));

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
          defaultValue={budget.name}
        />
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium">Categorías</legend>
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-md border border-(--color-border) p-2">
          {categories.map((category) => (
            <label key={category.categoryId} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="categoryIds"
                value={category.categoryId}
                defaultChecked={selectedIds.has(category.categoryId)}
              />
              {category.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="amount" className="text-sm font-medium">
          Monto
        </label>
        <Input
          id="amount"
          name="amount"
          required
          inputMode="decimal"
          // `budget.amount` llega con la precisión completa de la base de
          // datos (p. ej. "1000.0000"); se recorta a un valor editable más
          // natural para el campo, sin afectar el monto real almacenado.
          defaultValue={Number(budget.amount).toString()}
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
          defaultValue={budget.warningPercentage}
        />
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
