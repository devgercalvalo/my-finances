"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIABILITY_TYPE_LABELS, LIABILITY_TYPES } from "../../domain/liability-type";
import type { LiabilityDetail } from "../../application/get-liability-detail";
import {
  updateLiabilityAction,
  type UpdateLiabilityActionState,
} from "../actions/update-liability-action";

const initialState: UpdateLiabilityActionState = { error: null };

/** Editar pasivo (docs/04-api/liabilities.md, sección 6). */
export function EditLiabilityForm({ liability }: { liability: LiabilityDetail }) {
  const boundAction = updateLiabilityAction.bind(null, liability.liabilityId);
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
          maxLength={150}
          defaultValue={liability.name}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="liabilityType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="liabilityType"
          name="liabilityType"
          required
          defaultValue={liability.liabilityType}
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          {LIABILITY_TYPES.map((type) => (
            <option key={type} value={type}>
              {LIABILITY_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="estimatedPayoffDate" className="text-sm font-medium">
          Fecha estimada de liquidación{" "}
          <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="estimatedPayoffDate"
          name="estimatedPayoffDate"
          type="date"
          defaultValue={liability.estimatedPayoffDate ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="description"
          name="description"
          defaultValue={liability.description ?? ""}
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
