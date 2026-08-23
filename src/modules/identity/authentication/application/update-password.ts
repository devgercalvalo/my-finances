import { createSupabaseServerClient } from "@/infrastructure/auth/server-client";
import { err, ok, type Result } from "@/shared/domain/result";
import { NoActiveSessionError } from "../domain/authentication-errors";

export type UpdatePasswordInput = {
  newPassword: string;
};

/**
 * Establece una nueva contraseña (docs/03-features/authentication.md,
 * caso de uso 7.4). Requiere una sesión de recuperación válida, establecida
 * previamente por /api/auth/callback al intercambiar el enlace de Supabase.
 */
export async function updatePassword({
  newPassword,
}: UpdatePasswordInput): Promise<Result<true, NoActiveSessionError>> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return err(new NoActiveSessionError());
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) {
    return err(new NoActiveSessionError());
  }

  return ok(true);
}
