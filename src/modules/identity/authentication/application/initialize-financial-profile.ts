import { db } from "@/infrastructure/database/client";
import { userFinancialProfiles } from "@/infrastructure/database/schema";

/**
 * Crea el perfil financiero inicial de un usuario si todavía no existe.
 *
 * RN-AUTH-009: debe crearse una sola vez por usuario. La idempotencia se
 * garantiza con `ON CONFLICT DO NOTHING` sobre la llave primaria
 * (`user_id`), a prueba de condiciones de carrera — no con una lectura
 * previa seguida de una inserción condicional.
 *
 * Los valores por defecto (moneda base, locale, zona horaria) los provee
 * la propia tabla (`docs/02-architecture/database.md`, sección 8); esta
 * función no los duplica aquí.
 */
export async function initializeFinancialProfile(userId: string): Promise<void> {
  await db.insert(userFinancialProfiles).values({ userId }).onConflictDoNothing();
}
