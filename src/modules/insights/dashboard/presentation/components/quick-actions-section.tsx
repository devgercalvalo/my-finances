import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/shared/presentation/cn";

const ACTIONS = [
  { href: "/transactions/new/income", label: "Registrar ingreso", variant: "positive" },
  { href: "/transactions/new/expense", label: "Registrar gasto", variant: "negative" },
  { href: "/transactions/new/transfer", label: "Transferir", variant: "secondary" },
  {
    href: "/transactions/new/credit-card-payment",
    label: "Pagar tarjeta",
    variant: "secondary",
  },
  { href: "/budgets/new", label: "Crear presupuesto", variant: "secondary" },
  { href: "/goals/new", label: "Crear meta", variant: "secondary" },
] as const;

/**
 * Acciones rápidas (docs/03-features/dashboard.md, sección 15;
 * docs/05-ui/dashboard.md, sección 11).
 */
export function QuickActionsSection() {
  return (
    <section>
      <h2 className="mb-3 text-sm font-medium text-(--color-text-secondary)">
        Acciones rápidas
      </h2>
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className={cn(buttonVariants({ size: "sm", variant: action.variant }))}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
