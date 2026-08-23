"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  registerExpenseAction,
  type RegisterExpenseActionState,
} from "../actions/register-expense-action";
import type { AccountOption, CategoryOption } from "./register-income-form";

const initialState: RegisterExpenseActionState = { error: null };

/**
 * Registrar gasto (docs/05-ui/transactions.md, sección 4). Una compra con
 * tarjeta usa este mismo formulario: `accounts` puede incluir cuentas
 * CREDIT_CARD (ADR-002, sección 10).
 */
export function RegisterExpenseForm({
  accounts,
  categories,
}: {
  accounts: AccountOption[];
  categories: CategoryOption[];
}) {
  const [state, formAction, isPending] = useActionState(
    registerExpenseAction,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="accountId" className="text-sm font-medium">
          Cuenta
        </label>
        <select
          id="accountId"
          name="accountId"
          required
          defaultValue=""
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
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
        <label htmlFor="categoryId" className="text-sm font-medium">
          Categoría <span className="text-[--color-text-secondary]">(recomendada)</span>
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue=""
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="">Sin categoría</option>
          {categories.map((category) => (
            <option key={category.categoryId} value={category.categoryId}>
              {category.label}
            </option>
          ))}
        </select>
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
          placeholder="0.00"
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
          placeholder="Supermercado"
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
