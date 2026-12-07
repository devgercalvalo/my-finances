import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { listCategories } from "@/modules/money/categories";
import { listTransactions } from "@/modules/money/transactions";
import { flattenCategoryTree } from "@/modules/money/transactions/presentation/flatten-categories";
import { TransactionFilters } from "@/modules/money/transactions/presentation/components/transaction-filters";
import { TransactionRow } from "@/modules/money/transactions/presentation/components/transaction-row";

type TransactionsSearchParams = {
  from?: string;
  to?: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
  status?: string;
  search?: string;
  page?: string;
};

/**
 * /transactions — Historial (docs/05-ui/transactions.md, sección 3).
 */
export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<TransactionsSearchParams>;
}) {
  const filters = await searchParams;
  const user = await requireAuthenticatedUser();

  const [accounts, categoryTree, result] = await Promise.all([
    listAccounts(user.userId, { status: "ACTIVE" }),
    listCategories(user.userId, { status: "ACTIVE" }),
    listTransactions(
      user.userId,
      {
        from: filters.from || undefined,
        to: filters.to || undefined,
        accountId: filters.accountId || undefined,
        categoryId: filters.categoryId || undefined,
        transactionType: filters.transactionType || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined,
      },
      { page: filters.page ? Number(filters.page) : 1 },
    ),
  ]);

  const hasFilters = Object.values(filters).some(Boolean);
  const totalPages = Math.max(1, Math.ceil(result.totalItems / result.pageSize));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold md:text-3xl">Movimientos</h1>
        <div className="flex gap-2">
          <Link
            href="/transactions/new/income"
            className={cn(buttonVariants({ size: "sm", variant: "positive" }))}
          >
            + Ingreso
          </Link>
          <Link
            href="/transactions/new/expense"
            className={cn(buttonVariants({ size: "sm", variant: "negative" }))}
          >
            + Gasto
          </Link>
          <DropdownMenu label="Más ⋯">
            <DropdownMenuItem href="/transactions/new/transfer">
              Transferir
            </DropdownMenuItem>
            <DropdownMenuItem href="/transactions/new/credit-card-payment">
              Pagar tarjeta
            </DropdownMenuItem>
            <DropdownMenuItem href="/transactions/new/adjustment">
              Ajustar saldo
            </DropdownMenuItem>
            <DropdownMenuItem href="/transactions/import">Importar CSV</DropdownMenuItem>
          </DropdownMenu>
        </div>
      </div>

      <TransactionFilters
        accounts={accounts}
        categories={flattenCategoryTree(categoryTree)}
        values={filters}
      />

      {result.data.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          {hasFilters ? (
            <>
              No encontramos movimientos con estos filtros.
              <br />
              Intenta ajustar el rango de fechas o los criterios de búsqueda.
            </>
          ) : (
            <>
              Aún no has registrado movimientos.
              <br />
              Registra tu primer ingreso o gasto para comenzar a ver tu historial
              financiero.
            </>
          )}
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-(--color-border)">
            {result.data.map((transaction) => (
              <TransactionRow key={transaction.transactionId} transaction={transaction} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 text-sm">
              {result.page > 1 && (
                <Link
                  href={buildPageHref(filters, result.page - 1)}
                  className="text-(--color-text-secondary) hover:underline"
                >
                  « Anterior
                </Link>
              )}
              <span className="text-(--color-text-secondary)">
                Página {result.page} de {totalPages}
              </span>
              {result.page < totalPages && (
                <Link
                  href={buildPageHref(filters, result.page + 1)}
                  className="text-(--color-text-secondary) hover:underline"
                >
                  Siguiente »
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function buildPageHref(filters: TransactionsSearchParams, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "page") params.set(key, value);
  }
  params.set("page", String(page));
  return `/transactions?${params.toString()}`;
}
