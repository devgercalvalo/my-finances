import Link from "next/link";
import { getAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { signOutAction } from "@/modules/identity/authentication/presentation/actions/sign-out-action";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/accounts", label: "Cuentas" },
  { href: "/transactions", label: "Movimientos" },
  { href: "/budgets", label: "Presupuestos" },
  { href: "/goals", label: "Metas" },
  { href: "/wealth", label: "Patrimonio" },
  { href: "/reports", label: "Reportes" },
  { href: "/monthly-comparison", label: "Comparativo" },
  { href: "/trends", label: "Tendencias" },
  { href: "/financial-health", label: "Salud financiera" },
  { href: "/alerts", label: "Alertas" },
  { href: "/settings", label: "Configuración" },
] as const;

/**
 * Layout de las rutas privadas (docs/05-ui/navigation.md, secciones 3-4).
 *
 * La protección de sesión (RN-AUTH-004) vive en `proxy.ts`, que ya
 * redirige a /login antes de que este layout se renderice. Aquí solo se
 * consulta la identidad para mostrarla en la barra superior.
 */
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-(--color-border) px-6 py-3">
        <span className="text-sm text-(--color-text-secondary)">{user?.email}</span>
        <form action={signOutAction}>
          <Button type="submit" variant="ghost" size="sm">
            Cerrar sesión
          </Button>
        </form>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-(--color-border) p-4 md:block">
          <div className="mb-6 text-lg font-semibold">Mis Finanzas</div>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm text-(--color-text-primary) hover:bg-(--color-surface)"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
