"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  registerContributionAction,
  type RegisterContributionActionState,
} from "../actions/register-contribution-action";

const initialState: RegisterContributionActionState = { error: null };

export type TransactionOption = { transactionId: string; label: string };

/**
 * Agregar aportación (docs/05-ui/goals.md, sección 6). El selector de
 * transacción lista transacciones confirmadas existentes — Goals nunca
 * permite capturar un monto "suelto" sin respaldo real (RN-GOL-005).
 */
export function RegisterContributionForm({
  goalId,
  transactions,
  isFiltered = false,
}: {
  goalId: string;
  transactions: TransactionOption[];
  /** `true` cuando la lista está vacía por un filtro de búsqueda, no porque no existan transacciones. */
  isFiltered?: boolean;
}) {
  const boundAction = registerContributionAction.bind(null, goalId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="transactionId" className="text-sm font-medium">
          Transacción
        </label>
        {transactions.length === 0 ? (
          <p className="text-sm text-(--color-text-secondary)">
            {isFiltered ? (
              "No encontramos transacciones con esa búsqueda."
            ) : (
              <>
                No tienes transacciones confirmadas todavía.{" "}
                <Link href="/transactions/new/income" className="underline">
                  Registra un ingreso primero
                </Link>
                .
              </>
            )}
          </p>
        ) : (
          <select
            id="transactionId"
            name="transactionId"
            required
            defaultValue=""
            className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="" disabled>
              Selecciona una transacción
            </option>
            {transactions.map((transaction) => (
              <option key={transaction.transactionId} value={transaction.transactionId}>
                {transaction.label}
              </option>
            ))}
          </select>
        )}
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
          placeholder="10000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="contributionDate" className="text-sm font-medium">
          Fecha
        </label>
        <Input
          id="contributionDate"
          name="contributionDate"
          type="date"
          required
          defaultValue={today}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-(--color-negative)">
          {state.error}
        </p>
      )}

      <Button type="submit" pending={isPending} disabled={transactions.length === 0}>
        {isPending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
