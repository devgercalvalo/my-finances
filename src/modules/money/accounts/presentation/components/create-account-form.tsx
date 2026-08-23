"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACCOUNT_TYPE_LABELS, ACCOUNT_TYPES } from "../../domain/account-type";
import {
  createAccountAction,
  type CreateAccountActionState,
} from "../actions/create-account-action";

const initialState: CreateAccountActionState = { error: null };

export function CreateAccountForm() {
  const [state, formAction, isPending] = useActionState(
    createAccountAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input id="name" name="name" required maxLength={150} placeholder="BBVA Nómina" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="accountType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="accountType"
          name="accountType"
          required
          defaultValue=""
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="" disabled>
            Selecciona un tipo
          </option>
          {ACCOUNT_TYPES.map((type) => (
            <option key={type} value={type}>
              {ACCOUNT_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="currencyCode" className="text-sm font-medium">
          Moneda
        </label>
        <Input
          id="currencyCode"
          name="currencyCode"
          required
          maxLength={3}
          defaultValue="MXN"
          className="uppercase"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="institutionName" className="text-sm font-medium">
          Institución <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input id="institutionName" name="institutionName" maxLength={150} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input id="description" name="description" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="openedOn" className="text-sm font-medium">
          Fecha de apertura{" "}
          <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input id="openedOn" name="openedOn" type="date" />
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
