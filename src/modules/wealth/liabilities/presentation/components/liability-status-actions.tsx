"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { payOffLiabilityAction } from "../actions/pay-off-liability-action";
import { cancelLiabilityAction } from "../actions/cancel-liability-action";

/** docs/05-ui/liabilities.md, sección 8: liquidar/cancelar requieren confirmación. */
export function LiabilityStatusActions({
  liabilityId,
  status,
}: {
  liabilityId: string;
  status: string;
}) {
  if (status !== "ACTIVE") {
    return null;
  }

  return (
    <div className="flex gap-2">
      <form
        action={payOffLiabilityAction.bind(null, liabilityId)}
        onSubmit={(event) => {
          const confirmed = window.confirm(
            "¿Marcar esta deuda como liquidada?\n\nDejará de sumar a tu patrimonio, pero conservarás todo su historial.",
          );
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="secondary" size="sm">
          Marcar como liquidada
        </SubmitButton>
      </form>
      <form
        action={cancelLiabilityAction.bind(null, liabilityId)}
        onSubmit={(event) => {
          const confirmed = window.confirm(
            "¿Cancelar esta deuda?\n\nDejará de sumar a tu patrimonio, pero conservarás todo su historial.",
          );
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="destructive" size="sm">
          Cancelar
        </SubmitButton>
      </form>
    </div>
  );
}
