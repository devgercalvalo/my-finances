import { pgSchema, uuid } from "drizzle-orm/pg-core";

/**
 * Referencia mínima a `auth.users`, la tabla que administra Supabase Auth.
 *
 * Mis Finanzas NUNCA debe modificar la estructura de esta tabla
 * (docs/02-architecture/database.md, sección 7). Esta declaración existe
 * únicamente para poder expresar llaves foráneas type-safe desde nuestras
 * propias tablas hacia `auth.users(id)`.
 *
 * drizzle.config.ts restringe `schemaFilter` a ["public"], por lo que
 * drizzle-kit nunca generará ni aplicará migraciones sobre el esquema `auth`.
 */
const authSchema = pgSchema("auth");

export const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
});
