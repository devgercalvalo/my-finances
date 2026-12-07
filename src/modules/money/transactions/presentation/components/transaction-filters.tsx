import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import {
  TRANSACTION_STATUSES,
  TRANSACTION_STATUS_LABELS,
} from "../../domain/transaction-type";
import {
  TRANSACTION_TYPES,
  TRANSACTION_TYPE_LABELS,
} from "../../domain/transaction-type";
import type { AccountOption } from "./register-income-form";

export type TransactionFiltersValues = {
  from?: string;
  to?: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
  status?: string;
  search?: string;
};

/**
 * Filtros del historial (docs/05-ui/transactions.md, sección 3;
 * docs/03-features/transactions.md, secciones 16-17). Navegación por GET:
 * no requiere JavaScript en el cliente.
 *
 * Plegables con `<details>` nativo para no ocupar media pantalla en el
 * teléfono: cerrados por defecto y abiertos cuando hay filtros aplicados,
 * para que siempre se vea qué está filtrando la lista. El botón muestra
 * cuántos filtros hay activos y "Limpiar" los quita todos.
 */
export function TransactionFilters({
  accounts,
  categories,
  values,
}: {
  accounts: AccountOption[];
  categories: { categoryId: string; label: string }[];
  values: TransactionFiltersValues;
}) {
  const activeCount = FILTER_KEYS.filter((key) => Boolean(values[key])).length;

  return (
    <details open={activeCount > 0} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <span className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}>
          <span aria-hidden="true" className="transition-transform group-open:rotate-90">
            ›
          </span>
          {activeCount > 0 ? `Filtros (${activeCount})` : "Filtros"}
        </span>
      </summary>
      {activeCount > 0 && (
        <Link
          href="/transactions"
          className="mt-2 inline-block text-sm text-(--color-text-secondary) underline"
        >
          Limpiar filtros
        </Link>
      )}
      <form
        className="relative z-0 mt-3 grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap"
        method="get"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="from"
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Desde
          </label>
          <Input id="from" name="from" type="date" defaultValue={values.from ?? ""} />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="to"
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Hasta
          </label>
          <Input id="to" name="to" type="date" defaultValue={values.to ?? ""} />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="accountId"
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Cuenta
          </label>
          <select
            id="accountId"
            name="accountId"
            defaultValue={values.accountId ?? ""}
            className="h-10 w-full min-w-0 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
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
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Categoría
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={values.categoryId ?? ""}
            className="h-10 w-full min-w-0 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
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
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Tipo
          </label>
          <select
            id="transactionType"
            name="transactionType"
            defaultValue={values.transactionType ?? ""}
            className="h-10 w-full min-w-0 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="">Todos</option>
            {TRANSACTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {TRANSACTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="status"
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={values.status ?? ""}
            className="h-10 w-full min-w-0 rounded-md border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
          >
            <option value="">Todos</option>
            {TRANSACTION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {TRANSACTION_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-2 flex flex-1 flex-col gap-1">
          <label
            htmlFor="search"
            className="text-xs font-medium text-(--color-text-secondary)"
          >
            Buscar
          </label>
          <Input
            id="search"
            name="search"
            defaultValue={values.search ?? ""}
            placeholder="Descripción"
          />
        </div>

        <Button
          type="submit"
          variant="secondary"
          size="sm"
          className="col-span-2 sm:col-auto"
        >
          Filtrar
        </Button>
      </form>
    </details>
  );
}

const FILTER_KEYS = [
  "from",
  "to",
  "accountId",
  "categoryId",
  "transactionType",
  "status",
  "search",
] as const satisfies readonly (keyof TransactionFiltersValues)[];
