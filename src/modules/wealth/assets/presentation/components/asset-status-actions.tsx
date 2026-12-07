"use client";

import { SubmitButton } from "@/components/ui/submit-button";
import { markAssetSoldAction } from "../actions/mark-asset-sold-action";
import { disposeAssetAction } from "../actions/dispose-asset-action";

/**
 * docs/05-ui/assets.md, sección 7: vender/dar de baja siempre requiere
 * confirmación explícita.
 */
export function AssetStatusActions({
  assetId,
  status,
}: {
  assetId: string;
  status: string;
}) {
  if (status !== "ACTIVE") {
    return null;
  }

  return (
    <div className="flex gap-2">
      <form
        action={markAssetSoldAction.bind(null, assetId)}
        onSubmit={(event) => {
          const confirmed = window.confirm(
            "¿Marcar este activo como vendido?\n\nDejará de sumar a tu patrimonio actual, pero conservarás todo su historial de valuaciones.",
          );
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="secondary" size="sm">
          Marcar como vendido
        </SubmitButton>
      </form>
      <form
        action={disposeAssetAction.bind(null, assetId)}
        onSubmit={(event) => {
          const confirmed = window.confirm(
            "¿Dar de baja este activo?\n\nDejará de sumar a tu patrimonio actual, pero conservarás todo su historial.",
          );
          if (!confirmed) event.preventDefault();
        }}
      >
        <SubmitButton variant="destructive" size="sm">
          Dar de baja
        </SubmitButton>
      </form>
    </div>
  );
}
