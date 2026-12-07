import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { listAccounts } from "@/modules/money/accounts";
import { listCategories } from "@/modules/money/categories";
import { listTransactions } from "@/modules/money/transactions";
import { flattenCategoryTree } from "@/modules/money/transactions/presentation/flatten-categories";
import { TransactionRow } from "@/modules/money/transactions/presentation/components/transaction-row";
import { getReport } from "@/modules/insights/reports";
import { ReportFilters } from "@/modules/insights/reports/presentation/components/report-filters";
import { ReportSummarySection } from "@/modules/insights/reports/presentation/components/report-summary-section";
import { ReportCategoryBreakdownSection } from "@/modules/insights/reports/presentation/components/report-category-breakdown-section";
import { buildRangePresets } from "@/modules/insights/reports/presentation/report-range-presets";
import { currentPeriod, periodToDateRange } from "@/shared/dates/month-period";

type ReportsSearchParams = {
  from?: string;
  to?: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
};

/**
 * /reports — Reportes (docs/05-ui/reports.md, sección 3): a diferencia
 * del Dashboard, permite examinar cualquier rango de fechas y exportar el
 * historial filtrado.
 */
export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<ReportsSearchParams>;
}) {
  const filters = await searchParams;
  const user = await requireAuthenticatedUser();

  // Por defecto, el rango se inicializa en el mes actual (docs/05-ui/reports.md,
  // sección 3), para que Reportes se sienta una extensión del Dashboard.
  const defaultRange = periodToDateRange(currentPeriod());
  const from = filters.from || defaultRange.from;
  const to = filters.to || defaultRange.to;

  const [accounts, categoryTree, reportResult] = await Promise.all([
    listAccounts(user.userId, { status: "ACTIVE" }),
    listCategories(user.userId, { status: "ACTIVE" }),
    getReport(user.userId, {
      from,
      to,
      accountId: filters.accountId || undefined,
      categoryId: filters.categoryId || undefined,
    }),
  ]);

  const flatCategories = flattenCategoryTree(categoryTree);
  const presets = buildRangePresets();
  const filterValues = {
    from,
    to,
    accountId: filters.accountId,
    categoryId: filters.categoryId,
    transactionType: filters.transactionType,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Reportes</h1>
        <p className="text-sm text-(--color-text-secondary)">
          A diferencia del Dashboard, aquí puedes examinar cualquier periodo y exportar tu
          información.
        </p>
      </div>

      <ReportFilters
        accounts={accounts}
        categories={flatCategories}
        values={filterValues}
        presets={presets}
      />

      {!reportResult.ok ? (
        <p role="alert" className="text-sm text-(--color-negative)">
          {reportResult.error.message}
        </p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <ReportSummarySection summary={reportResult.value.summary} />
            <ReportCategoryBreakdownSection
              categories={reportResult.value.categoryBreakdown}
              currency={reportResult.value.summary.currency}
            />
          </div>

          <TransactionsDetail
            userId={user.userId}
            from={from}
            to={to}
            accountId={filters.accountId}
            categoryId={filters.categoryId}
            transactionType={filters.transactionType}
          />
        </>
      )}
    </div>
  );
}

async function TransactionsDetail({
  userId,
  from,
  to,
  accountId,
  categoryId,
  transactionType,
}: {
  userId: string;
  from: string;
  to: string;
  accountId?: string;
  categoryId?: string;
  transactionType?: string;
}) {
  // RN-REP-001: los reportes solo usan transacciones CONFIRMED.
  const result = await listTransactions(
    userId,
    { from, to, accountId, categoryId, transactionType, status: "CONFIRMED" },
    { pageSize: 100 },
  );

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-medium text-(--color-text-secondary)">
        Detalle de movimientos
      </h2>
      {result.data.length === 0 ? (
        <p className="text-sm text-(--color-text-secondary)">
          No encontramos movimientos en este rango de fechas.
          <br />
          Intenta ampliar el periodo seleccionado.
        </p>
      ) : (
        <div className="rounded-lg border border-(--color-border)">
          {result.data.map((transaction) => (
            <TransactionRow key={transaction.transactionId} transaction={transaction} />
          ))}
        </div>
      )}
      {result.totalItems > result.data.length && (
        <p className="text-xs text-(--color-text-secondary)">
          Mostrando los primeros {result.data.length} de {result.totalItems} movimientos.
          Exporta a CSV para ver el historial completo.
        </p>
      )}
    </div>
  );
}
