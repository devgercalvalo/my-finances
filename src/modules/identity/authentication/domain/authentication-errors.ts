import { DomainError } from "@/shared/errors/domain-error";

/**
 * Credenciales inválidas al iniciar sesión.
 *
 * El mensaje es deliberadamente genérico (RN-AUTH-006): nunca revela si el
 * correo existe o si la contraseña fue la incorrecta.
 */
export class InvalidCredentialsError extends DomainError {
  constructor() {
    super("INVALID_CREDENTIALS", "No fue posible iniciar sesión con esas credenciales.");
  }
}

/**
 * No existe una sesión de recuperación válida al intentar establecer una
 * nueva contraseña (enlace expirado, ya usado, o el usuario llegó
 * directamente a /reset-password sin pasar por el flujo de recuperación).
 */
export class NoActiveSessionError extends DomainError {
  constructor() {
    super(
      "NO_ACTIVE_SESSION",
      "El enlace de recuperación ya no es válido. Solicita uno nuevo.",
    );
  }
}
