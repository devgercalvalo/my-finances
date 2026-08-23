/**
 * Punto de entrada del esquema técnico completo de Mis Finanzas.
 *
 * Organizado por Bounded Context (docs/02-architecture/folder-structure.md,
 * sección 24). Insights sigue sin tablas propias (todos sus módulos son
 * de solo lectura sobre otros contextos); Automation ganó su primera
 * tabla (`categorization_rules`) al construir Reglas de categorización.
 */
export * from "./identity";
export * from "./money";
export * from "./planning";
export * from "./wealth";
export * from "./automation";
