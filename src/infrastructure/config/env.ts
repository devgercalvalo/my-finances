import "server-only";
import { z } from "zod";

/**
 * Variables de entorno validadas del lado servidor.
 *
 * Importar "server-only" garantiza que este módulo (y por lo tanto las
 * credenciales que expone) nunca se incluya en un bundle de cliente.
 *
 * Ver docs/02-architecture/tech-stack.md, secciones 10, 12 y 14.
 */
const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatorio"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

function loadServerEnv() {
  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "Variables de entorno inválidas o faltantes:",
      parsed.error.flatten().fieldErrors,
    );
    throw new Error(
      "Configuración de entorno inválida. Revisa .env.local contra .env.example.",
    );
  }

  return parsed.data;
}

export const serverEnv = loadServerEnv();

/**
 * Subconjunto seguro de exponer al navegador.
 * Nunca incluir SUPABASE_SERVICE_ROLE_KEY ni DATABASE_URL aquí.
 */
export const publicEnv = {
  supabaseUrl: serverEnv.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: serverEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};
