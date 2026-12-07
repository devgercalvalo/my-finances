import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getDashboard } from "@/modules/insights/dashboard";
import { MonthlySummarySection } from "@/modules/insights/dashboard/presentation/components/monthly-summary-section";
import { FinancialStateSection } from "@/modules/insights/dashboard/presentation/components/financial-state-section";
import { DashboardAccountsSection } from "@/modules/insights/dashboard/presentation/components/dashboard-accounts-section";
import { TopCategoriesSection } from "@/modules/insights/dashboard/presentation/components/top-categories-section";
import { RecentTransactionsSection } from "@/modules/insights/dashboard/presentation/components/recent-transactions-section";
import { BudgetsSection } from "@/modules/insights/dashboard/presentation/components/budgets-section";
import { GoalsSection } from "@/modules/insights/dashboard/presentation/components/goals-section";
import { QuickActionsSection } from "@/modules/insights/dashboard/presentation/components/quick-actions-section";

/**
 * /dashboard — pantalla principal (docs/03-features/dashboard.md;
 * docs/05-ui/dashboard.md). Resumen del mes, Estado financiero, Mis
 * cuentas, Gastos por categoría, Presupuestos, Metas, Últimos movimientos
 * y Accesos rápidos. Sin Recomendaciones todavía — Insights/recommendations
 * no existe aún.
 */
export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  const dashboard = await getDashboard(user.userId);

  if (dashboard.accounts.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold md:text-3xl">Bienvenido</h1>
        <p className="text-sm text-(--color-text-secondary)">
          Comienza agregando tu primera cuenta para empezar a controlar tus finanzas.
        </p>
        <Link href="/accounts/new" className={cn(buttonVariants(), "w-fit")}>
          + Nueva cuenta
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Hola, {user.email}</h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MonthlySummarySection summary={dashboard.summary} />
        <FinancialStateSection state={dashboard.financialState} />
      </div>

      <DashboardAccountsSection accounts={dashboard.accounts} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopCategoriesSection
          categories={dashboard.topCategories}
          currency={dashboard.summary.currency}
        />
        <BudgetsSection budgets={dashboard.budgets} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GoalsSection goals={dashboard.goals} />
        <RecentTransactionsSection transactions={dashboard.recentTransactions} />
      </div>

      <QuickActionsSection />
    </div>
  );
}
