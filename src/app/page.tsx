import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/infrastructure/auth/current-user";

/**
 * Ruta raíz (docs/05-ui/navigation.md, sección 8): un usuario autenticado
 * llega a /dashboard; uno sin sesión, a /login.
 */
export default async function RootPage() {
  const user = await getAuthenticatedUser();
  redirect(user ? "/dashboard" : "/login");
}
