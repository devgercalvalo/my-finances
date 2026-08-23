"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createRuleAction,
  type CreateRuleActionState,
} from "../actions/create-rule-action";

export type CategoryOption = { categoryId: string; label: string };

const initialState: CreateRuleActionState = { error: null };

/**
 * Crear regla (docs/03-features/categorization-rules.md, sección 5,
 * CA-CAT-RULE-001).
 */
export function CreateRuleForm({ categories }: { categories: CategoryOption[] }) {
  const [state, formAction, isPending] = useActionState(createRuleAction, initialState);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="matchText" className="text-sm font-medium">
          Si la descripción contiene…
        </label>
        <Input id="matchText" name="matchText" required placeholder="Uber" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="categoryId" className="text-sm font-medium">
          …asigna la categoría
        </label>
        <select
          id="categoryId"
          name="categoryId"
          required
          defaultValue=""
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          <option value="" disabled>
            Selecciona una categoría
          </option>
          {categories.map((category) => (
            <option key={category.categoryId} value={category.categoryId}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Guardando…" : "Crear regla"}
      </Button>
    </form>
  );
}
