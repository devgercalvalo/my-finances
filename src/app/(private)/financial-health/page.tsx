import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getFinancialHealth } from "@/modules/insights/financial-health";
import { HealthIndicatorCard } from "@/modules/insights/financial-health/presentation/components/health-indicator-card";
import {
  DEBT_LEVEL_LABELS,
  DEBT_LEVEL_TONE,
  EMERGENCY_FUND_LEVEL_LABELS,
  EMERGENCY_FUND_LEVEL_TONE,
} from "@/modules/insights/financial-health/presentation/level-labels";

/**
 * /financial-health — Salud financiera (docs/03-features/financial-health.md, sección 8).
 */
export default async function FinancialHealthPage() {
  const user = await requireAuthenticatedUser();
  const data = await getFinancialHealth(user.userId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Salud financiera</h1>
        <p className="text-sm text-(--color-text-secondary)">
          ¿Estoy en una posición financiera sólida, o vulnerable ante un imprevisto?
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <HealthIndicatorCard
          title="Fondo de emergencia"
          months={data.emergencyFund.monthsCovered}
          levelLabel={
            data.emergencyFund.level
              ? EMERGENCY_FUND_LEVEL_LABELS[data.emergencyFund.level]
              : null
          }
          tone={
            data.emergencyFund.level
              ? EMERGENCY_FUND_LEVEL_TONE[data.emergencyFund.level]
              : null
          }
          detailLabel="Saldo líquido actual"
          detailAmount={data.emergencyFund.liquidBalance}
          currency={data.currency}
          explanation="Cuántos meses de gasto podrías cubrir con tu saldo líquido actual si dejaras de tener ingresos, con base en tu gasto promedio de los últimos 3 meses."
        />
        <HealthIndicatorCard
          title="Endeudamiento"
          months={data.debt.monthsToPayOff}
          levelLabel={data.debt.level ? DEBT_LEVEL_LABELS[data.debt.level] : null}
          tone={data.debt.level ? DEBT_LEVEL_TONE[data.debt.level] : null}
          detailLabel="Deuda total (tarjetas + pasivos)"
          detailAmount={data.debt.totalDebt}
          currency={data.currency}
          explanation="Cuántos meses de tu ingreso promedio de los últimos 3 meses tomaría saldar toda tu deuda actual."
        />
      </div>
    </div>
  );
}
