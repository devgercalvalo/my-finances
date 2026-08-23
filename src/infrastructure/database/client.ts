import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { serverEnv } from "@/infrastructure/config/env";
import * as schema from "./schema";

/**
 * Cliente único de Drizzle + PostgreSQL para toda la aplicación.
 *
 * Solo la capa de infraestructura de cada módulo debe importar `db`
 * (docs/02-architecture/folder-structure.md, sección 53). Ningún
 * componente ni Server Action debe consultar tablas directamente.
 */
const queryClient = postgres(serverEnv.DATABASE_URL, {
  // Adecuado para entornos serverless (Vercel): conexiones cortas y pocas
  // a la vez. Ajustar si se detectan cuellos de botella reales.
  max: 1,
});

export const db = drizzle(queryClient, { schema });
