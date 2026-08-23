"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIABILITY_TYPE_LABELS, LIABILITY_TYPES } from "../../domain/liability-type";
import {
  createLiabilityAction,
  type CreateLiabilityActionState,
} from "../actions/create-liability-action";

const initialState: CreateLiabilityActionState = { error: null };

export type AssetOption = { assetId: string; name: string };

/** Nueva deuda (docs/05-ui/liabilities.md, sección 5). */
export function CreateLiabilityForm({ assets }: { assets: AssetOption[] }) {
  const [state, formAction, isPending] = useActionState(
    createLiabilityAction,
    initialState,
  );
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
          placeholder="Hipoteca — Casa Familiar"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="liabilityType" className="text-sm font-medium">
          Tipo
        </label>
        <select
          id="liabilityType"
          name="liabilityType"
          required
          defaultValue=""
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          <option value="" disabled>
            Selecciona un tipo
          </option>
          {LIABILITY_TYPES.map((type) => (
            <option key={type} value={type}>
              {LIABILITY_TYPE_LABELS[type]}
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
        <label htmlFor="initialBalance" className="text-sm font-medium">
          Saldo pendiente
        </label>
        <Input
          id="initialBalance"
          name="initialBalance"
          required
          inputMode="decimal"
          placeholder="1900000.00"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="initialBalanceDate" className="text-sm font-medium">
          Fecha de este saldo
        </label>
        <Input
          id="initialBalanceDate"
          name="initialBalanceDate"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="originalAmount" className="text-sm font-medium">
          Monto original <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="originalAmount" name="originalAmount" inputMode="decimal" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="contractedOn" className="text-sm font-medium">
          Fecha de contratación{" "}
          <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="contractedOn" name="contractedOn" type="date" max={today} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="estimatedPayoffDate" className="text-sm font-medium">
          Fecha estimada de liquidación{" "}
          <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <Input id="estimatedPayoffDate" name="estimatedPayoffDate" type="date" />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="relatedAssetId" className="text-sm font-medium">
          Activo relacionado{" "}
          <span className="text-(--color-text-secondary)">(opcional)</span>
        </label>
        <select
          id="relatedAssetId"
          name="relatedAssetId"
          defaultValue=""
          className="h-10 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
        >
          <option value="">Ninguno</option>
          {assets.map((asset) => (
            <option key={asset.assetId} value={asset.assetId}>
              {asset.name}
            </option>
          ))}
        </select>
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
