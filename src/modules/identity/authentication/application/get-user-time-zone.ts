import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { userFinancialProfiles } from "@/infrastructure/database/schema";

const DEFAULT_TIME_ZONE = "America/Mexico_City";

/**
 * Zona horaria del perfil financiero (docs/02-architecture/database.md,
 * sección 8). Contrato público de Identity para que otros contextos
 * calculen "hoy" y "las 9:00" en la hora del usuario, no la del servidor.
 */
export async function getUserTimeZone(userId: string): Promise<string> {
  const [profile] = await db
    .select({ timeZone: userFinancialProfiles.timeZone })
    .from(userFinancialProfiles)
    .where(eq(userFinancialProfiles.userId, userId));

  return profile?.timeZone ?? DEFAULT_TIME_ZONE;
}
