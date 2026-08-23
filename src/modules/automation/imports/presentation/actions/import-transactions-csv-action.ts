"use server";

import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { importTransactionsCsv } from "../../application/import-transactions-csv";
import type { ImportSkippedRow } from "../../application/import-transactions-csv";

export type ImportTransactionsCsvActionState = {
  error: string | null;
  result: { importedCount: number; skipped: ImportSkippedRow[] } | null;
};

export async function importTransactionsCsvAction(
  _prevState: ImportTransactionsCsvActionState,
  formData: FormData,
): Promise<ImportTransactionsCsvActionState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Selecciona un archivo CSV.", result: null };
  }

  const user = await requireAuthenticatedUser();
  const text = await file.text();
  const outcome = await importTransactionsCsv(user.userId, text);

  if (!outcome.ok) {
    const message =
      outcome.error === "INVALID_HEADER"
        ? "El archivo no tiene el formato esperado. Usa el mismo formato que exporta Reportes."
        : "El archivo está vacío.";
    return { error: message, result: null };
  }

  return {
    error: null,
    result: { importedCount: outcome.importedCount, skipped: outcome.skipped },
  };
}
