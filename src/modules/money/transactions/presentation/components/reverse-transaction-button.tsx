"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  reverseTransactionAction,
  type ReverseTransactionActionState,
} from "../actions/reverse-transaction-action";

const initialState: ReverseTransactionActionState = { error: null };

/**
 * docs/05-ui/transactions.md, sección 9: revertir siempre requiere
 * confirmación explícita (es una operación financiera real, RN-TXN-011).
 * Solo se renderiza sobre transacciones CONFIRMED (ver /transactions/[id]/page.tsx).
 */
export function ReverseTransactionButton({ transactionId }: { transactionId: string }) {
  const boundAction = reverseTransactionAction.bind(null, transactionId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "¿Revertir este movimiento?\n\nSe creará un nuevo movimiento que cancela este, y ambos quedarán visibles en tu historial. Esta acción no se puede deshacer.",
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      {state.error && (
        <p role="alert" className="mb-2 text-sm text-[--color-negative]">
          {state.error}
        </p>
      )}
      <Button type="submit" variant="destructive" size="sm" disabled={isPending}>
        {isPending ? "Revirtiendo…" : "Revertir"}
      </Button>
    </form>
  );
}
