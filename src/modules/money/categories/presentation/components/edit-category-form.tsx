"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  updateCategoryAction,
  type UpdateCategoryActionState,
} from "../actions/update-category-action";
import type { CategoryDetail } from "../../application/get-category";

const initialState: UpdateCategoryActionState = { error: null };

export function EditCategoryForm({ category }: { category: CategoryDetail }) {
  const boundAction = updateCategoryAction.bind(null, category.categoryId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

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
          maxLength={120}
          defaultValue={category.name}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="icon" className="text-sm font-medium">
          Ícono <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="icon" name="icon" defaultValue={category.icon ?? ""} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="color" className="text-sm font-medium">
          Color <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="color" name="color" defaultValue={category.color ?? ""} />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-(--color-positive)">Cambios guardados.</p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
