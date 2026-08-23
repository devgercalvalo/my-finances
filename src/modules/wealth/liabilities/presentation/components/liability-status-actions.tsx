"use client";

import { Button } from "@/components/ui/button";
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
        <Button type="submit" variant="secondary" size="sm">
          Marcar como liquidada
        </Button>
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
        <Button type="submit" variant="destructive" size="sm">
          Cancelar
        </Button>
      </form>
    </div>
  );
}
