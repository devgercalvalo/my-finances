"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  importTransactionsCsvAction,
  type ImportTransactionsCsvActionState,
} from "../actions/import-transactions-csv-action";

const initialState: ImportTransactionsCsvActionState = { error: null, result: null };

/**
 * Formulario de importación (docs/03-features/csv-import.md, sección 5):
 * sin paso de vista previa, el resultado se muestra de inmediato.
 */
export function ImportCsvForm() {
  const [state, formAction, isPending] = useActionState(
    importTransactionsCsvAction,
    initialState,
  );

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <form action={formAction} className="flex flex-col gap-3" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="file" className="text-sm font-medium">
            Archivo CSV
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            required
            className="text-sm"
          />
          <p className="text-xs text-(--color-text-secondary)">
            Mismo formato que exporta{" "}
            <span className="font-mono">
              operation_date,description,category,account,type,amount,currency
            </span>
            . Solo se importan filas de tipo INCOME o EXPENSE.
          </p>
        </div>

        {state.error && (
          <p role="alert" className="text-sm text-(--color-negative)">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Importando…" : "Importar"}
        </Button>
      </form>

      {state.result && (
        <Card>
          <p className="text-sm font-medium">
            {state.result.importedCount} transacciones importadas.
          </p>
          {state.result.skipped.length > 0 && (
            <>
              <p className="mt-2 text-sm text-(--color-text-secondary)">
                {state.result.skipped.length} filas omitidas:
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-xs text-(--color-text-secondary)">
                {state.result.skipped.map((row) => (
                  <li key={row.rowNumber}>
                    Fila {row.rowNumber}: {row.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
