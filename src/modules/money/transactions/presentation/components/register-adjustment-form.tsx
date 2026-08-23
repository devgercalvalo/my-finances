"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  registerAdjustmentAction,
  type RegisterAdjustmentActionState,
} from "../actions/register-adjustment-action";
import type { AccountOption } from "./register-income-form";

const initialState: RegisterAdjustmentActionState = { error: null };

/**
 * Ajustar saldo (docs/05-ui/transactions.md, sección 7): mismo layout que
 * ingreso/gasto, sin categoría. El monto acepta signo (positivo o
 * negativo) porque el ajuste no tiene una dirección implícita.
 */
export function RegisterAdjustmentForm({ accounts }: { accounts: AccountOption[] }) {
  const [state, formAction, isPending] = useActionState(
    registerAdjustmentAction,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <p className="text-sm text-(--color-text-secondary)">
        Usa este formulario para capturar el saldo inicial de una cuenta o corregir una
        discrepancia excepcional.
      </p>

      <div className="flex flex-col gap-1">
        <label htmlFor="accountId" className="text-sm font-medium">
          Cuenta
        </label>
        <select
          id="accountId"
          name="accountId"
          required
          defaultValue=""
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          <option value="" disabled>
            Selecciona una cuenta
          </option>
          {accounts.map((account) => (
            <option key={account.accountId} value={account.accountId}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="amount" className="text-sm font-medium">
          Monto{" "}
          <span className="text-(--color-text-secondary)">(puede ser negativo)</span>
        </label>
        <Input
          id="amount"
          name="amount"
          required
          inputMode="decimal"
          placeholder="15000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="operationDate" className="text-sm font-medium">
          Fecha
        </label>
        <Input
          id="operationDate"
          name="operationDate"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción
        </label>
        <Input
          id="description"
          name="description"
          required
          maxLength={255}
          placeholder="Saldo inicial BBVA"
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
