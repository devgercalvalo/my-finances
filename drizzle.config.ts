import { defineConfig } from "drizzle-kit";

// Carga .env.local manualmente porque drizzle-kit se ejecuta fuera del
// runtime de Next.js y no aplica su carga automática de variables de entorno.
import { config } from "dotenv";
config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL no está definida. Copia .env.example a .env.local y complétala.",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infrastructure/database/schema/index.ts",
  out: "./drizzle/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  // Supabase administra el esquema `auth`; Drizzle Kit nunca debe intentar
  // generar ni aplicar migraciones sobre él (docs/02-architecture/database.md,
  // sección 7). Solo gestionamos el esquema `public`.
  schemaFilter: ["public"],
  strict: true,
  verbose: true,
});
