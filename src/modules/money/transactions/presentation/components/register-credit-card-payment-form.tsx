"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  registerCreditCardPaymentAction,
  type RegisterCreditCardPaymentActionState,
} from "../actions/register-credit-card-payment-action";
import type { AccountOption } from "./register-income-form";

const initialState: RegisterCreditCardPaymentActionState = { error: null };

/**
 * Pagar tarjeta (docs/05-ui/transactions.md, sección 6). `creditCards`
 * solo incluye cuentas de tipo CREDIT_CARD (ADR-001); `sourceAccounts`
 * excluye tarjetas de crédito, ya que pagar una tarjeta con otra tarjeta
 * no es un flujo contemplado en el MVP. Sin campo de categoría (RN-TXN-005).
 */
export function RegisterCreditCardPaymentForm({
  sourceAccounts,
  creditCards,
}: {
  sourceAccounts: AccountOption[];
  creditCards: AccountOption[];
}) {
  const [state, formAction, isPending] = useActionState(
    registerCreditCardPaymentAction,
    initialState,
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="sourceAccountId" className="text-sm font-medium">
          Cuenta de pago
        </label>
        <select
          id="sourceAccountId"
          name="sourceAccountId"
          required
          defaultValue=""
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="" disabled>
            Selecciona una cuenta
          </option>
          {sourceAccounts.map((account) => (
            <option key={account.accountId} value={account.accountId}>
              {account.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="creditCardAccountId" className="text-sm font-medium">
          Tarjeta a pagar
        </label>
        <select
          id="creditCardAccountId"
          name="creditCardAccountId"
          required
          defaultValue=""
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="" disabled>
            Selecciona una tarjeta
          </option>
          {creditCards.map((account) => (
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
          placeholder="Pago HSBC"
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
