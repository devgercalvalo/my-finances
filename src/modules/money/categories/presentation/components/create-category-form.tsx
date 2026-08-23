"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORY_TYPE_LABELS, CATEGORY_TYPES } from "../../domain/category-type";
import {
  createCategoryAction,
  type CreateCategoryActionState,
} from "../actions/create-category-action";

const initialState: CreateCategoryActionState = { error: null };

export function CreateCategoryForm({
  defaultCategoryType,
  parentCategoryId,
}: {
  defaultCategoryType?: string;
  parentCategoryId?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createCategoryAction,
    initialState,
  );
  const isSubcategory = Boolean(parentCategoryId);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      {parentCategoryId && (
        <input type="hidden" name="parentCategoryId" value={parentCategoryId} />
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input id="name" name="name" required maxLength={120} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="categoryType" className="text-sm font-medium">
          Tipo
        </label>
        {isSubcategory ? (
          <>
            {/* Un <select disabled> no se envía con el formulario; se fija
                el valor mediante un input oculto y se muestra de solo lectura. */}
            <input type="hidden" name="categoryType" value={defaultCategoryType ?? ""} />
            <div className="flex h-10 items-center rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-secondary)">
              {defaultCategoryType
                ? CATEGORY_TYPE_LABELS[
                    defaultCategoryType as (typeof CATEGORY_TYPES)[number]
                  ]
                : ""}
            </div>
            <span className="text-xs text-(--color-text-secondary)">
              Heredado de la categoría padre.
            </span>
          </>
        ) : (
          <select
            id="categoryType"
            name="categoryType"
            required
            defaultValue={defaultCategoryType ?? ""}
            className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="" disabled>
              Selecciona un tipo
            </option>
            {CATEGORY_TYPES.map((type) => (
              <option key={type} value={type}>
                {CATEGORY_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="icon" className="text-sm font-medium">
          Ícono <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="icon" name="icon" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="color" className="text-sm font-medium">
          Color <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="color" name="color" placeholder="#E07A5F" />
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
