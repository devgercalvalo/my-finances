/**
 * Result<T, E> — representa el éxito o fracaso de una operación sin recurrir
 * a excepciones para flujo de control esperado (por ejemplo, una regla de
 * negocio violada). Las excepciones se reservan para errores inesperados.
 */
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
