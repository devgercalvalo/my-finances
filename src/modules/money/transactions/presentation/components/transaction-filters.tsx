import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  return (
    <form className="relative z-0 flex flex-wrap items-end gap-3" method="get">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="from"
          className="text-xs font-medium text-[--color-text-secondary]"
        >
          Desde
        </label>
        <Input id="from" name="from" type="date" defaultValue={values.from ?? ""} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="to" className="text-xs font-medium text-[--color-text-secondary]">
          Hasta
        </label>
        <Input id="to" name="to" type="date" defaultValue={values.to ?? ""} />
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

      <div className="flex flex-col gap-1">
        <label
          htmlFor="status"
          className="text-xs font-medium text-[--color-text-secondary]"
        >
          Estado
        </label>
        <select
          id="status"
          name="status"
          defaultValue={values.status ?? ""}
          className="h-10 rounded-md border border-[--color-border] bg-[--color-surface] px-3 text-sm text-[--color-text-primary]"
        >
          <option value="">Todos</option>
          {TRANSACTION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {TRANSACTION_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <label
          htmlFor="search"
          className="text-xs font-medium text-[--color-text-secondary]"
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

      <Button type="submit" variant="secondary" size="sm">
        Filtrar
      </Button>
    </form>
  );
}
