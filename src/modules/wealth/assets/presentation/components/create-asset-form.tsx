"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSET_TYPE_LABELS, ASSET_TYPES } from "../../domain/asset-type";
import {
  createAssetAction,
  type CreateAssetActionState,
} from "../actions/create-asset-action";

const initialState: CreateAssetActionState = { error: null };

/**
 * Nuevo activo (docs/05-ui/assets.md, sección 4). Al elegir el tipo
 * `CASH` se muestra una advertencia sin bloquear la acción (RN-AST-005).
 */
export function CreateAssetForm() {
  const [state, formAction, isPending] = useActionState(createAssetAction, initialState);
  const [assetType, setAssetType] = useState<string>("");
  const today = new Date().toISOString().slice(0, 10);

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
          placeholder="Casa Familiar"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="assetType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="assetType"
          name="assetType"
          required
          defaultValue=""
          onChange={(event) => setAssetType(event.target.value)}
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          <option value="" disabled>
            Selecciona un tipo
          </option>
          {ASSET_TYPES.map((type) => (
            <option key={type} value={type}>
              {ASSET_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
        {assetType === "CASH" && (
          <p className="mt-1 text-xs text-(--color-text-secondary)">
            El dinero que ya está en tus cuentas (bancos, efectivo, wallets) no necesita
            registrarse aquí: ya forma parte de tu patrimonio automáticamente. Usa este
            tipo solo para dinero que no esté representado por ninguna cuenta.
          </p>
        )}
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
        <label htmlFor="initialValue" className="text-sm font-medium">
          Valor actual
        </label>
        <Input
          id="initialValue"
          name="initialValue"
          required
          inputMode="decimal"
          placeholder="3250000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="initialValuationDate" className="text-sm font-medium">
          Fecha de esta valuación
        </label>
        <Input
          id="initialValuationDate"
          name="initialValuationDate"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="acquisitionDate" className="text-sm font-medium">
          Fecha de adquisición{" "}
          <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="acquisitionDate" name="acquisitionDate" type="date" max={today} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="acquisitionValue" className="text-sm font-medium">
          Valor de adquisición{" "}
          <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="acquisitionValue" name="acquisitionValue" inputMode="decimal" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="description" name="description" />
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
