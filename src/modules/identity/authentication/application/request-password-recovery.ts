import { createSupabaseServerClient } from "@/infrastructure/auth/server-client";

export type RequestPasswordRecoveryInput = {
  email: string;
  /** URL absoluta a la que Supabase redirigirá tras validar el enlace. */
  redirectTo: string;
};

/**
 * Solicita el envío de un correo de recuperación de contraseña
 * (docs/03-features/authentication.md, caso de uso 7.3).
 *
 * RN-AUTH-007: esta función nunca informa al llamador si el correo existe.
 * Cualquier error de Supabase se registra únicamente en el servidor; desde
 * la perspectiva del usuario, la solicitud siempre "se procesó".
 */
export async function requestPasswordRecovery({
  email,
  redirectTo,
}: RequestPasswordRecoveryInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    // No se propaga: revelar el error distinguiría "correo no encontrado"
    // de otros fallos, rompiendo RN-AUTH-007.
    console.error("Error al solicitar recuperación de contraseña:", error.message);
  }
}
