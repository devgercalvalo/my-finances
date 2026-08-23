/**
 * Alias semántico para identificadores de entidad (UUID).
 *
 * docs/02-architecture/database.md, sección 3.7: los identificadores son
 * UUID y no deben contener información del usuario ni de la entidad.
 */
export type EntityId = string;
