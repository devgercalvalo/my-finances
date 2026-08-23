"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  updateAccountAction,
  type UpdateAccountActionState,
} from "../actions/update-account-action";
import type { AccountDetail } from "../../application/get-account-detail";

const initialState: UpdateAccountActionState = { error: null };

export function EditAccountForm({ account }: { account: AccountDetail }) {
  const boundAction = updateAccountAction.bind(null, account.accountId);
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
          defaultValue={account.name}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="institutionName" className="text-sm font-medium">
          Institución <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="institutionName"
          name="institutionName"
          maxLength={150}
          defaultValue={account.institutionName ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="description"
          name="description"
          defaultValue={account.description ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="openedOn" className="text-sm font-medium">
          Fecha de apertura{" "}
          <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="openedOn"
          name="openedOn"
          type="date"
          defaultValue={account.openedOn ?? ""}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-[--color-negative]">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-[--color-positive]">Cambios guardados.</p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
