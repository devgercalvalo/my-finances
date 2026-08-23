import "server-only";
import { createSupabaseServerClient } from "./server-client";

/**
 * Identidad autenticada mínima que los módulos financieros pueden
 * consumir, sin conocer los detalles de Supabase Auth
 * (docs/03-features/authentication.md, sección 17).
 */
export type AuthenticatedUser = {
  userId: string;
  email: string | null;
};

/**
 * Resuelve al usuario autenticado a partir de la sesión del servidor.
 *
 * Devuelve `null` cuando no existe una sesión válida. Ningún caso de uso
 * financiero debe confiar en un `userId` enviado por el cliente
 * (RN-AUTH-002); esta función es la única fuente de verdad sobre "quién
 * es el usuario actual" del lado servidor.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return { userId: user.id, email: user.email ?? null };
}

/**
 * Igual que `getAuthenticatedUser`, pero lanza si no hay sesión.
 * Útil dentro de casos de uso que ya asumen una ruta protegida.
 */
export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();

  if (!user) {
    throw new Error("Se requiere una sesión autenticada para esta operación.");
  }

  return user;
}
