import { ImportCsvForm } from "@/modules/automation/imports/presentation/components/import-csv-form";

/**
 * /transactions/import — Importación CSV (docs/03-features/csv-import.md, sección 5).
 */
export default function ImportTransactionsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Importar CSV</h1>
        <p className="text-sm text-(--color-text-secondary)">
          Importa varias transacciones a la vez desde un archivo CSV con el mismo formato
          que exporta Reportes.
        </p>
      </div>

      <ImportCsvForm />
    </div>
  );
}
