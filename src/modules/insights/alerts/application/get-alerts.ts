import { listBudgets } from "@/modules/planning/budgets";
import { getFinancialHealth } from "@/modules/insights/financial-health";
import { currentPeriod } from "@/shared/dates/month-period";

export type AlertSeverity = "warning" | "critical";
export type AlertSource = "BUDGET" | "EMERGENCY_FUND" | "DEBT";

export type AlertItem = {
  id: string;
  source: AlertSource;
  severity: AlertSeverity;
  title: string;
  description: string;
  href: string;
};

/**
 * Modelo de lectura de Alertas (docs/03-features/alerts.md). No persiste
 * nada ni introduce una entidad nueva (sección 3, decisión de alcance
 * explícita): combina `listBudgets` (Planning) y `getFinancialHealth`
 * (Insights), ambos contratos públicos ya existentes, reutilizando sus
 * umbrales tal cual (RN-ALT-003).
 */
export async function getAlerts(userId: string): Promise<AlertItem[]> {
  const period = currentPeriod();
  const [budgets, health] = await Promise.all([
    listBudgets(userId, { period, status: "ACTIVE" }),
    getFinancialHealth(userId),
  ]);

  const alerts: AlertItem[] = [];

  // RN-ALT-001/002: como máximo una alerta por presupuesto, excedido
  // tiene prioridad sobre cerca del límite.
  for (const budget of budgets) {
    const percentage = Math.round(budget.consumedPercentage);
    const formattedAmount = formatCurrency(budget.amount, budget.currencyCode);
    if (budget.consumedPercentage >= 100) {
      alerts.push({
        id: `budget-${budget.budgetId}`,
        source: "BUDGET",
        severity: "critical",
        title: `Presupuesto "${budget.name}" excedido`,
        description: `Llevas ${percentage}% de tu límite de ${formattedAmount}.`,
        href: `/budgets/${budget.budgetId}`,
      });
    } else if (budget.consumedPercentage >= budget.warningPercentage) {
      alerts.push({
        id: `budget-${budget.budgetId}`,
        source: "BUDGET",
        severity: "warning",
        title: `Presupuesto "${budget.name}" cerca de su límite`,
        description: `Llevas ${percentage}% de tu límite de ${formattedAmount}.`,
        href: `/budgets/${budget.budgetId}`,
      });
    }
  }

  // RN-ALT-003: mismos umbrales que docs/03-features/financial-health.md.
  if (health.emergencyFund.level === "CRITICAL") {
    alerts.push({
      id: "emergency-fund",
      source: "EMERGENCY_FUND",
      severity: "critical",
      title: "Fondo de emergencia crítico",
      description: `Tu saldo líquido cubre menos de 1 mes de gasto (${health.emergencyFund.monthsCovered ?? 0} meses).`,
      href: "/financial-health",
    });
  } else if (health.emergencyFund.level === "LOW") {
    alerts.push({
      id: "emergency-fund",
      source: "EMERGENCY_FUND",
      severity: "warning",
      title: "Fondo de emergencia bajo",
      description: `Tu saldo líquido cubre ${health.emergencyFund.monthsCovered} meses de gasto.`,
      href: "/financial-health",
    });
  }

  if (health.debt.level === "HIGH") {
    alerts.push({
      id: "debt",
      source: "DEBT",
      severity: "critical",
      title: "Endeudamiento alto",
      description: `Saldar tu deuda actual tomaría ${health.debt.monthsToPayOff} meses de tu ingreso promedio.`,
      href: "/financial-health",
    });
  }

  // RN-ALT-005: críticas primero.
  return alerts.sort((a, b) => severityWeight(a.severity) - severityWeight(b.severity));
}

function severityWeight(severity: AlertSeverity): number {
  return severity === "critical" ? 0 : 1;
}

/** Mismo formato que `CurrencyAmount` (`src/components/data-display/currency-amount.tsx`). */
function formatCurrency(amount: string, currency: string): string {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency }).format(
    Number(amount),
  );
}
