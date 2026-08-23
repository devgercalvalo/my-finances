import { createBrowserClient } from "@supabase/ssr";

/**
 * Cliente de Supabase para uso en componentes de cliente ("use client").
 *
 * Solo utiliza claves públicas (anon key). Nunca debe usarse para
 * operaciones administrativas ni para consultar tablas financieras
 * directamente (docs/02-architecture/tech-stack.md, sección 10).
 *
 * Lee `process.env.NEXT_PUBLIC_*` directamente (no desde
 * `@/infrastructure/config/env`, que está marcado `server-only` e
 * incluiría de forma indebida ese código en el bundle del navegador).
 * Next.js reemplaza estas variables `NEXT_PUBLIC_*` en tiempo de build,
 * tanto para servidor como para cliente.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
