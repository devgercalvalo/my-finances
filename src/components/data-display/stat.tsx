import { cn } from "@/shared/presentation/cn";

/**
 * Grupo de cifras clave con etiqueta (Ingresos/Gastos/Ahorro, Presupuestado/
 * Gastado/Disponible…). En teléfono cada cifra es una fila "etiqueta … monto"
 * — tres montos grandes no caben lado a lado sin partirse —; desde `sm` se
 * muestran en columnas (docs/05-ui/dashboard.md, sección 14: una columna en
 * móvil).
 */
export function StatGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <dl className={cn("grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4", className)}>
      {children}
    </dl>
  );
}

export function Stat({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 sm:flex-col sm:items-start sm:justify-start sm:gap-1">
      <dt className="text-xs tracking-wide text-(--color-text-secondary)">{label}</dt>
      {/* Cifra protagonista en la serif de títulos (design-system.md, 5). */}
      <dd className="font-display flex flex-col items-end gap-1 text-right sm:items-start sm:text-left">
        {children}
      </dd>
    </div>
  );
}
