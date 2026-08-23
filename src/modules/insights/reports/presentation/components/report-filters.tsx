import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { TRANSACTION_TYPES, TRANSACTION_TYPE_LABELS } from "@/modules/money/transactions";
import { cn } from "@/shared/presentation/cn";
import type { RangePreset } from "../report-range-presets";

export type ReportFiltersValues = {
  from: string;
  to: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
};

/**
 * Selector de rango + filtros de Reportes (docs/05-ui/reports.md,
 * secciones 3-4). Navegación por GET, sin JavaScript de cliente, igual
 * que `TransactionFilters` — aquí sin estado ni búsqueda porque no forman
 * parte del contrato de `GET /api/v1/reports/summary`
 * (docs/04-api/reports.md, sección 3).
 */
export function ReportFilters({
  accounts,
  categories,
  values,
  presets,
}: {
  accounts: { accountId: string; name: string }[];
  categories: { categoryId: string; label: string }[];
  values: ReportFiltersValues;
  presets: RangePreset[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2 text-xs">
        {presets.map((preset) => (
          <Link
            key={preset.label}
            href={buildFilterHref({ ...values, from: preset.from, to: preset.to })}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              values.from === preset.from && values.to === preset.to && "underline",
            )}
          >
            {preset.label}
          </Link>
        ))}
      </div>

      <form className="relative z-0 flex flex-wrap items-end gap-3" method="get">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="from"
            className="text-xs font-medium text-[--color-text-secondary]"
          >
            Desde
          </label>
          <Input id="from" name="from" type="date" defaultValue={values.from} required />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="to"
            className="text-xs font-medium text-[--color-text-secondary]"
          >
            Hasta
          </label>
          <Input id="to" name="to" type="date" defaultValue={values.to} required />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="accountId"
            className="text-xs font-medium text-[--color-text-secondary]"
          >
            Cuenta
          </label>
          <select
            id="accountId"
            name="accountId"
            defaultValue={values.accountId ?? ""}
            className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
          >
            <option value="">Todas</option>
            {accounts.map((account) => (
              <option key={account.accountId} value={account.accountId}>
                {account.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="categoryId"
            className="text-xs font-medium text-[--color-text-secondary]"
          >
            Categoría
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={values.categoryId ?? ""}
            className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
          >
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="transactionType"
            className="text-xs font-medium text-[--color-text-secondary]"
          >
            Tipo
          </label>
          <select
            id="transactionType"
            name="transactionType"
            defaultValue={values.transactionType ?? ""}
            className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
          >
            <option value="">Todos</option>
            {TRANSACTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {TRANSACTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" variant="secondary" size="sm">
          Consultar
        </Button>

        <a
          href={`/api/reports/transactions.csv?${buildQuery(values)}`}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          Exportar CSV
        </a>
      </form>
    </div>
  );
}

function buildFilterHref(values: ReportFiltersValues): string {
  return `/reports?${buildQuery(values)}`;
}

function buildQuery(values: ReportFiltersValues): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) {
      params.set(key, value);
    }
  }
  return params.toString();
}
