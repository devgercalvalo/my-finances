"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { linkAssetAction, type LinkAssetActionState } from "../actions/link-asset-action";
import type { AssetOption } from "./create-liability-form";

const initialState: LinkAssetActionState = { error: null };

/** Asociar/cambiar activo relacionado (docs/04-api/liabilities.md, sección 9). */
export function LinkAssetForm({
  liabilityId,
  assets,
  currentAssetId,
}: {
  liabilityId: string;
  assets: AssetOption[];
  currentAssetId: string | null;
}) {
  const boundAction = linkAssetAction.bind(null, liabilityId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex items-end gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor="assetId" className="text-xs text-[--color-text-secondary]">
          Activo relacionado
        </label>
        <select
          id="assetId"
          name="assetId"
          defaultValue={currentAssetId ?? ""}
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="" disabled>
            Selecciona un activo
          </option>
          {assets.map((asset) => (
            <option key={asset.assetId} value={asset.assetId}>
              {asset.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
        {isPending ? "Guardando…" : "Asociar"}
      </Button>
      {state.error && (
        <p role="alert" className="text-sm text-[--color-negative]">
          {state.error}
        </p>
      )}
    </form>
  );
}
