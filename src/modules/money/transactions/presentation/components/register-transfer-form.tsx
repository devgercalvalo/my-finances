"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  registerTransferAction,
  type RegisterTransferActionState,
} from "../actions/register-transfer-action";
import type { AccountOption } from "./register-income-form";

const initialState: RegisterTransferActionState = { error: null };

/**
 * Transferir (docs/05-ui/transactions.md, sección 5). Sin campo de
 * categoría (RN-TXN-005). Si origen y destino coinciden, el error llega
 * desde el servidor (RN-TXN-009); ver también la validación redundante
 * del lado del cliente para feedback inmediato.
 */
export function RegisterTransferForm({ accounts }: { accounts: AccountOption[] }) {
  const [state, formAction, isPending] = useActionState(
    registerTransferAction,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="sourceAccountId" className="text-sm font-medium">
          Cuenta origen
        </label>
        <select
          id="sourceAccountId"
          name="sourceAccountId"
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
        <label htmlFor="destinationAccountId" className="text-sm font-medium">
          Cuenta destino
        </label>
        <select
          id="destinationAccountId"
          name="destinationAccountId"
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
          placeholder="Transferencia BBVA a Nu"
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
