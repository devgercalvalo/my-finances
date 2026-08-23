import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/infrastructure/auth/server-client";

/**
 * GET /api/auth/callback (docs/04-api/authentication.md, sección 5.1).
 *
 * Requerido por Supabase para completar la confirmación de correo y los
 * enlaces de recuperación de contraseña: intercambia el `code` recibido
 * por una sesión válida y redirige según el flujo de origen.
 *
 * No requiere sesión previa — es, precisamente, el mecanismo que la
 * establece.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
