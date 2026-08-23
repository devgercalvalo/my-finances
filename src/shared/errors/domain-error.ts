/**
 * Error base para violaciones de reglas del dominio.
 *
 * Distinto de un error técnico/inesperado: un DomainError representa una
 * condición de negocio conocida (por ejemplo, "cuenta inactiva") que la
 * capa de presentación debe poder traducir a un mensaje seguro para el
 * usuario (docs/02-architecture/folder-structure.md, sección 42).
 */
export class DomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}
