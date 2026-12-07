"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/shared/presentation/cn";

/**
 * Navegación principal de las rutas privadas (docs/05-ui/navigation.md).
 *
 * - Escritorio (≥ md): menú lateral fijo (`SidebarNav`).
 * - Teléfono: botón "Menú" en la barra superior que despliega la misma
 *   lista (`MobileNav`) — sección 9. Se cierra al elegir una opción, con
 *   Escape o al cambiar de ruta.
 *
 * Es componente de cliente porque necesita la ruta actual para resaltar el
 * ítem activo (sección 6), comunicado también con `aria-current` y no solo
 * con color (sección 10).
 */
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

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              // Ítem activo: marca de tinta a la izquierda, como el índice
              // de una libreta (además de aria-current, no solo color).
              "rounded-r-lg border-l-2 border-transparent px-3 py-2 text-sm text-(--color-text-secondary) transition-colors hover:bg-(--color-surface) hover:text-(--color-text-primary)",
              active &&
                "border-(--color-text-primary) bg-(--color-surface) font-medium text-(--color-text-primary)",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Marca "Mis Finanzas" en la serif de títulos (design-system.md, 5). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "font-display block text-xl font-semibold tracking-tight text-(--color-text-primary)",
        className,
      )}
    >
      Mis Finanzas
    </Link>
  );
}

export function SidebarNav() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-(--color-border) px-3 py-5 md:block">
      <BrandMark className="mb-6 px-3" />
      <NavLinks />
    </aside>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Cerrar al cambiar de ruta (p. ej. con el botón "atrás" del teléfono),
  // ajustando el estado durante el render en vez de en un efecto.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-(--color-border) bg-(--color-surface) px-3 text-sm font-medium text-(--color-text-primary)"
      >
        <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        Menú
      </button>

      {open && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => setOpen(false)}
          />
          {/* Se posiciona bajo la barra superior (el <header> es `relative`). */}
          <div
            id="mobile-nav-panel"
            className="absolute inset-x-0 top-full z-50 max-h-[80dvh] overflow-y-auto border-b border-(--color-border) bg-(--color-background) px-2 py-3 shadow-[0_12px_24px_rgb(40_30_10/0.12)]"
          >
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * "‹ Atrás" para subpantallas (detalle, alta, edición) en el teléfono.
 * Instalada como PWA (ADR-003) la app abre sin la barra del navegador, así
 * que no existe su botón "atrás": sin esto, un detalle o un formulario
 * dejaría al usuario sin salida. No se muestra en las secciones principales
 * (se llega a ellas por el Menú).
 *
 * Solo usa `router.back()` si hubo navegación DENTRO de la app en esta
 * sesión: `window.history.length` no sirve (incluye páginas ajenas, p. ej.
 * la pestaña en blanco inicial), y retroceder ahí sacaría al usuario de la
 * app. Si se abrió directo en esa pantalla, vuelve a la sección principal.
 */
let inAppNavigations = -1; // el primer render (carga inicial) no cuenta

/** Sección principal de la ruta actual, si estamos en una subpantalla. */
function useParentSection() {
  const pathname = usePathname();
  const section = NAV_ITEMS.find((item) => isActive(pathname, item.href));
  return section && pathname !== section.href ? section : null;
}

/**
 * Marca en la barra superior del teléfono, en el lugar del menú lateral.
 * En subpantallas cede su espacio a "‹ Atrás": juntos no caben en 390 px.
 */
export function MobileBrand() {
  if (useParentSection()) return null;
  return <BrandMark className="truncate text-lg md:hidden" />;
}

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const section = useParentSection();

  useEffect(() => {
    inAppNavigations += 1;
  }, [pathname]);

  if (!section) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (inAppNavigations > 0) router.back();
        else router.push(section.href);
      }}
      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-(--color-text-primary) hover:bg-(--color-surface) md:hidden"
    >
      <span aria-hidden="true">‹</span>
      Atrás
    </button>
  );
}
