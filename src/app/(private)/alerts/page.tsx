import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { getAlerts } from "@/modules/insights/alerts";
import { AlertsList } from "@/modules/insights/alerts/presentation/components/alerts-list";

/**
 * /alerts — Alertas (docs/03-features/alerts.md, sección 5).
 */
export default async function AlertsPage() {
  const user = await requireAuthenticatedUser();
  const alerts = await getAlerts(user.userId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Alertas</h1>
        <p className="text-sm text-(--color-text-secondary)">
          ¿Hay algo que necesite mi atención ahora mismo?
        </p>
      </div>

      <AlertsList alerts={alerts} />
    </div>
  );
}
