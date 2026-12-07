import Link from "next/link";
import { Card } from "@/components/ui/card";

const OPTIONS = [
  { href: "/transactions/new/income", label: "Registrar ingreso" },
  { href: "/transactions/new/expense", label: "Registrar gasto" },
  { href: "/transactions/new/transfer", label: "Transferir" },
  { href: "/transactions/new/credit-card-payment", label: "Pagar tarjeta" },
  { href: "/transactions/new/adjustment", label: "Ajustar saldo" },
] as const;

/**
 * Punto de entrada a los cinco formularios especializados
 * (docs/03-features/transactions.md, sección 5; docs/05-ui/transactions.md,
 * sección 3 — el menú "⋯" agrupa las acciones menos frecuentes).
 */
export default function NewTransactionPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Registrar movimiento</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <Link key={option.href} href={option.href}>
            <Card className="transition-colors hover:bg-(--color-border)/20">
              <span className="font-medium">{option.label}</span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
