/**
 * Detecta una violación de restricción única de PostgreSQL (SQLSTATE
 * 23505). Drizzle ORM envuelve el error original del driver en su propio
 * error con `{ cause }` (encadenamiento estándar de Error), así que el
 * código SQLSTATE puede venir tanto en el error de nivel superior como en
 * `error.cause`, según la capa que lo haya lanzado.
 */
export function isUniqueViolation(error: unknown): boolean {
  return hasSqlState(error, "23505") || hasSqlState(getCause(error), "23505");
}

function hasSqlState(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

function getCause(error: unknown): unknown {
  return typeof error === "object" && error !== null && "cause" in error
    ? (error as { cause?: unknown }).cause
    : undefined;
}
