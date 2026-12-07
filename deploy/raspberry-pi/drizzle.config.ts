import { defineConfig } from "drizzle-kit";

// Igual que drizzle.config.ts de la raíz, pero toma DATABASE_URL del entorno
// (deploy.sh la apunta al túnel SSH hacia la Pi) en lugar de .env.local.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL no está definida.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infrastructure/database/schema/index.ts",
  out: "./drizzle/migrations",
  dbCredentials: { url: process.env.DATABASE_URL },
  schemaFilter: ["public"],
  strict: true,
  verbose: true,
});
