import { createSupabaseServerClient } from "@/infrastructure/auth/server-client";
import { err, ok, type Result } from "@/shared/domain/result";
import { InvalidCredentialsError } from "../domain/authentication-errors";
import { initializeFinancialProfile } from "./initialize-financial-profile";

export type SignInInput = {
  email: string;
  password: string;
};

export type SignInOutput = {
  userId: string;
};

/**
 * Inicia sesión con correo y contraseña (docs/03-features/authentication.md,
 * caso de uso 7.1). Delega la validación de credenciales a Supabase Auth
 * (RN-AUTH-008: nunca almacenamos contraseñas) e inicializa el perfil
 * financiero de forma idempotente tras un login exitoso (RN-AUTH-009).
 */
export async function signIn(
  input: SignInInput,
): Promise<Result<SignInOutput, InvalidCredentialsError>> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(input);

  if (error || !data.user) {
    return err(new InvalidCredentialsError());
  }

  await initializeFinancialProfile(data.user.id);

  return ok({ userId: data.user.id });
}
