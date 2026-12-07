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
// Variable opcional: vacía ("" en .env.example) cuenta como no configurada.
function optionalSecret(minLength: number) {
  return z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(minLength).optional(),
  );
}

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatorio"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  // Notificaciones push (docs/03-features/credit-card-reminders.md). Opcionales:
  // sin ellas la app funciona y la pantalla indica que no están configuradas.
  // VAPID_PRIVATE_KEY y CRON_SECRET nunca deben llevar prefijo NEXT_PUBLIC_.
  VAPID_PUBLIC_KEY: optionalSecret(1),
  VAPID_PRIVATE_KEY: optionalSecret(1),
  VAPID_SUBJECT: optionalSecret(1),
  CRON_SECRET: optionalSecret(32),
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
