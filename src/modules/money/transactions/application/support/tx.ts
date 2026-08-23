import type { db } from "@/infrastructure/database/client";

/**
 * Tipo del cliente transaccional de Drizzle (el `tx` recibido dentro de
 * `db.transaction(async (tx) => ...)`). Todas las escrituras de
 * Transactions ocurren dentro de una única transacción PostgreSQL
 * (ADR-002, sección 14; RN-TXN-013), así que los helpers de este módulo
 * reciben `tx` en vez de `db` directamente.
 */
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
