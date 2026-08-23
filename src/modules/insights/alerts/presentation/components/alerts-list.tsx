import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/shared/presentation/cn";
import type { AlertItem } from "../../application/get-alerts";

const SEVERITY_BORDER = {
  critical: "border-l-4 border-l-(--color-negative)",
  warning: "border-l-4 border-l-(--color-warning)",
} as const;

const SEVERITY_LABEL = {
  critical: "Crítica",
  warning: "Advertencia",
} as const;

const SEVERITY_LABEL_TONE = {
  critical: "text-(--color-negative)",
  warning: "text-(--color-warning)",
} as const;

/**
 * Lista de alertas (docs/03-features/alerts.md, sección 5; RN-ALT-004:
 * estado vacío positivo, nunca una lista vacía sin explicación).
 */
export function AlertsList({ alerts }: { alerts: AlertItem[] }) {
  if (alerts.length === 0) {
    return (
      <Card>
        <p className="text-sm font-medium">Todo en orden.</p>
        <p className="mt-1 text-sm text-(--color-text-secondary)">
          No encontramos presupuestos cerca de su límite ni señales de riesgo en tu salud
          financiera.
        </p>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {alerts.map((alert) => (
        <li key={alert.id}>
          <Link href={alert.href} className="block">
            <Card
              className={cn(
                "transition-colors hover:bg-(--color-surface)",
                SEVERITY_BORDER[alert.severity],
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{alert.title}</p>
                  <p className="mt-1 text-sm text-(--color-text-secondary)">
                    {alert.description}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-xs font-medium",
                    SEVERITY_LABEL_TONE[alert.severity],
                  )}
                >
                  {SEVERITY_LABEL[alert.severity]}
                </span>
              </div>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
