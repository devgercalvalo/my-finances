import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publicEnv } from "@/infrastructure/config/env";

/**
 * Cliente de Supabase para uso exclusivo del lado servidor (Server
 * Components, Server Actions, Route Handlers).
 *
 * Resuelve la sesión a partir de las cookies de la petición, siguiendo el
 * patrón recomendado por Supabase para Next.js App Router
 * (docs/03-features/authentication.md, sección 14.1-14.2).
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Ocurre cuando setAll se llama desde un Server Component (no
          // desde una Server Action o Route Handler). Es seguro ignorarlo
          // si existe un middleware que refresca la sesión; ver
          // docs/03-features/authentication.md, sección 14.2.
        }
      },
    },
  });
}
