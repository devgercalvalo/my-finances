"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSET_TYPE_LABELS, ASSET_TYPES } from "../../domain/asset-type";
import type { AssetDetail } from "../../application/get-asset-detail";
import {
  updateAssetAction,
  type UpdateAssetActionState,
} from "../actions/update-asset-action";

const initialState: UpdateAssetActionState = { error: null };

/** Editar activo: nombre, tipo y descripción (docs/04-api/assets.md, sección 6). */
export function EditAssetForm({ asset }: { asset: AssetDetail }) {
  const boundAction = updateAssetAction.bind(null, asset.assetId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <Input id="name" name="name" required maxLength={150} defaultValue={asset.name} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="assetType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="assetType"
          name="assetType"
          required
          defaultValue={asset.assetType}
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          {ASSET_TYPES.map((type) => (
            <option key={type} value={type}>
              {ASSET_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-[--color-text-secondary]">(opcional)</span>
        </label>
        <Input
          id="description"
          name="description"
          defaultValue={asset.description ?? ""}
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
