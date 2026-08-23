"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BALANCE_SOURCE_LABELS, BALANCE_SOURCES } from "../../domain/liability-type";
import {
  registerBalanceAction,
  type RegisterBalanceActionState,
} from "../actions/register-balance-action";

const initialState: RegisterBalanceActionState = { error: null };

/**
 * Actualizar saldo pendiente (docs/05-ui/liabilities.md, sección 7).
 * Siempre agrega, sin sobrescribir el historial (RN-LIA-004). Durante el
 * MVP esta actualización es manual (LIA-003).
 */
export function RegisterBalanceForm({ liabilityId }: { liabilityId: string }) {
  const boundAction = registerBalanceAction.bind(null, liabilityId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="balanceDate" className="text-sm font-medium">
          Fecha
        </label>
        <Input
          id="balanceDate"
          name="balanceDate"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="outstandingBalance" className="text-sm font-medium">
          Nuevo saldo
        </label>
        <Input
          id="outstandingBalance"
          name="outstandingBalance"
          required
          inputMode="decimal"
          placeholder="1820000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="source" className="text-sm font-medium">
          Origen
        </label>
        <select
          id="source"
          name="source"
          defaultValue="PAYMENT"
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          {BALANCE_SOURCES.map((source) => (
            <option key={source} value={source}>
              {BALANCE_SOURCE_LABELS[source]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium">
          Notas <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input id="notes" name="notes" />
      </div>

      <p className="text-xs text-[--color-text-secondary]">
        Este saldo se actualiza manualmente. Aún no calculamos automáticamente el efecto
        de tus pagos registrados en Movimientos.
      </p>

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
