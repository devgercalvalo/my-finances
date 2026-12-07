import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Protección de rutas privadas (RN-AUTH-004, docs/03-features/authentication.md)
 * y refresco de sesión de Supabase, siguiendo el patrón recomendado para
 * Next.js App Router.
 *
 * Nota: en Next.js 16 el archivo `middleware.ts` fue renombrado a
 * `proxy.ts` (y la función exportada de `middleware` a `proxy`); la
 * funcionalidad es idéntica. Ver node_modules/next/dist/docs/01-app/
 * 03-api-reference/03-file-conventions/proxy.md.
 */

// Rutas accesibles sin sesión (docs/05-ui/navigation.md, sección 8).
const PUBLIC_PATHS = new Set(["/", "/login", "/forgot-password", "/reset-password"]);

// Prefijos que nunca requieren sesión: health check, el intercambio de
// código que establece la propia sesión y los endpoints internos del cron
// (protegidos por su propio secreto, ver api/internal/reminders/route.ts).
const PUBLIC_PREFIXES = ["/api/health", "/api/auth/callback", "/api/internal/"];

function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // CA-AUTH-003: sin sesión, una ruta privada redirige a /login.
  if (!user && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  // CA-AUTH-004: con sesión, /login redirige al dashboard.
  if (user && pathname === "/login") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  matcher: [
    // manifest.webmanifest, sw.js y los íconos deben ser públicos: el sistema
    // los descarga sin cookies de sesión (ADR-003).
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
