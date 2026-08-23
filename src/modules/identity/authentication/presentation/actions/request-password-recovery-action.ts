"use server";

import { headers } from "next/headers";
import { requestPasswordRecovery } from "../../application/request-password-recovery";
import { forgotPasswordSchema } from "../schemas/forgot-password-schema";

export type RequestPasswordRecoveryState = {
  message: string | null;
  error: string | null;
};

// RN-AUTH-007: siempre el mismo mensaje, exista o no el correo.
const NEUTRAL_MESSAGE =
  "Si existe una cuenta asociada al correo, recibirás instrucciones para restablecer tu contraseña.";

export async function requestPasswordRecoveryAction(
  _prevState: RequestPasswordRecoveryState,
  formData: FormData,
): Promise<RequestPasswordRecoveryState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return { message: null, error: "Ingresa un correo válido." };
  }

  const origin = await resolveOrigin();

  await requestPasswordRecovery({
    email: parsed.data.email,
    redirectTo: `${origin}/api/auth/callback?next=/reset-password`,
  });

  return { message: NEUTRAL_MESSAGE, error: null };
}

/**
 * Deriva el origen (esquema + host) de la petición actual en vez de fijar
 * un dominio hardcodeado, para que el enlace de recuperación funcione
 * igual en local (localhost o 127.0.0.1) y en producción.
 */
async function resolveOrigin(): Promise<string> {
  const headersList = await headers();
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol =
    host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";

  return `${protocol}://${host}`;
}
