import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { cn } from "@/shared/presentation/cn";

/**
 * Menú desplegable ligero basado en `<details>`/`<summary>` nativo: sin
 * JavaScript de cliente, accesible por teclado por defecto, y se cierra
 * solo al hacer clic fuera (comportamiento nativo del navegador). Pensado
 * para agrupar acciones poco frecuentes (por ejemplo, el menú "⋯" de
 * docs/05-ui/transactions.md, sección 3), no para navegación compleja.
 */
export function DropdownMenu({
  label,
  className,
  children,
}: {
  label: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <details className={cn("group relative isolate z-20 inline-block", className)}>
      <summary
        className={cn(
          "inline-flex h-8 cursor-pointer list-none items-center justify-center rounded-md px-3 text-xs font-medium text-(--color-text-primary) transition-colors hover:bg-(--color-border)/30 [&::-webkit-details-marker]:hidden",
        )}
      >
        {label}
      </summary>
      <div className="absolute top-full right-0 z-50 mt-1 min-w-40 rounded-md border border-(--color-border) bg-(--color-surface) p-1 shadow-md">
        {children}
      </div>
    </details>
  );
}

export function DropdownMenuItem({
  className,
  ...props
}: LinkProps & { className?: string; children: React.ReactNode }) {
  return (
    <Link
      className={cn(
        "block rounded px-3 py-2 text-sm text-(--color-text-primary) hover:bg-(--color-border)/30",
        className,
      )}
      {...props}
    />
  );
}
