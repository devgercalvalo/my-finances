"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VALUATION_SOURCE_LABELS, VALUATION_SOURCES } from "../../domain/asset-type";
import {
  registerValuationAction,
  type RegisterValuationActionState,
} from "../actions/register-valuation-action";

const initialState: RegisterValuationActionState = { error: null };

/**
 * Nueva valuación (docs/05-ui/assets.md, sección 6). Siempre agrega, sin
 * reemplazar valuaciones anteriores (RN-AST-003).
 */
export function RegisterValuationForm({ assetId }: { assetId: string }) {
  const boundAction = registerValuationAction.bind(null, assetId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="valuationDate" className="text-sm font-medium">
          Fecha
        </label>
        <Input
          id="valuationDate"
          name="valuationDate"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="value" className="text-sm font-medium">
          Valor
        </label>
        <Input
          id="value"
          name="value"
          required
          inputMode="decimal"
          placeholder="3400000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="source" className="text-sm font-medium">
          Fuente
        </label>
        <select
          id="source"
          name="source"
          defaultValue="MARKET"
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          {VALUATION_SOURCES.map((source) => (
            <option key={source} value={source}>
              {VALUATION_SOURCE_LABELS[source]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium">
          Notas <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="notes" name="notes" />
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
