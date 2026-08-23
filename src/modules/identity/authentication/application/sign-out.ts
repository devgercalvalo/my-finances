import { createSupabaseServerClient } from "@/infrastructure/auth/server-client";

/**
 * Cierra la sesión activa (docs/03-features/authentication.md, caso de
 * uso 7.2). Invalida las cookies de sesión administradas por Supabase Auth.
 */
export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}
