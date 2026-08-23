# Mis Finanzas

# API Specification

## Settings

**Archivo:** `docs/04-api/settings.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para consultar y editar el perfil financiero del usuario (moneda base, zona horaria, locale, nombre para mostrar).

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3). El cambio de contraseña ya está documentado en `docs/04-api/authentication.md` (sección 4.4, `updatePasswordAction`) y no se repite aquí.

---

# 2. Recursos

```text
GET   /api/v1/settings/profile
PATCH /api/v1/settings/profile
```

Ambos requieren sesión válida. No existe `POST` porque el perfil siempre se crea automáticamente en el primer inicio de sesión (RN-SET-001, `docs/04-api/authentication.md` sección 5.2).

---

# 3. `GET /api/v1/settings/profile`

Equivalente, en estructura, a `GET /api/v1/me` (`docs/04-api/authentication.md`, sección 5.2), pero es el endpoint canónico para la pantalla de Configuración.

**Respuesta 200**

```json
{
  "displayName": "María López",
  "email": "maria@ejemplo.com",
  "baseCurrency": "MXN",
  "locale": "es-MX",
  "timeZone": "America/Mexico_City",
  "createdAt": "2026-07-10T09:15:00Z"
}
```

`email` se incluye como solo lectura (RN-SET-005); no aparece en el `PATCH`.

---

# 4. `PATCH /api/v1/settings/profile`

**Entrada** (todos los campos opcionales)

```json
{
  "displayName": "María López",
  "baseCurrency": "USD",
  "locale": "en-US",
  "timeZone": "America/Tijuana"
}
```

**Comportamiento:** actualiza `user_financial_profiles`. No modifica transacciones, movimientos, saldos ni valuaciones existentes (RN-SET-003).

**Respuesta 200**

```json
{ "updated": true }
```

**Errores**

| Código | `error.code`        | Caso                                                |
| ------ | ------------------- | --------------------------------------------------- |
| 400    | `INVALID_CURRENCY`  | `baseCurrency` no pertenece al catálogo soportado.  |
| 400    | `INVALID_TIME_ZONE` | `timeZone` no pertenece al catálogo IANA soportado. |
| 400    | `VALIDATION_ERROR`  | `displayName` excede el máximo de caracteres.       |

---

# 5. Server Actions equivalentes

| Server Action          | Endpoint equivalente                              |
| ---------------------- | ------------------------------------------------- |
| `updateProfileAction`  | `PATCH /api/v1/settings/profile`                  |
| `getProfileQuery`      | `GET /api/v1/settings/profile`                    |
| `updatePasswordAction` | Ver `docs/04-api/authentication.md`, sección 4.4. |

---

# 6. Reglas de negocio aplicadas

Aplica RN-SET-001 a RN-SET-006 de `docs/03-features/settings.md`. En particular, este endpoint nunca acepta cambios de correo electrónico (RN-SET-005) ni recalcula información financiera histórica al cambiar moneda base o zona horaria (RN-SET-003).

---

# 7. Documentos relacionados

- `docs/03-features/settings.md`
- `docs/04-api/authentication.md`
- `docs/02-architecture/database.md`
- `docs/05-ui/settings.md`

---

# 8. Impacto en el producto

Este contrato mantiene una única fuente de verdad (`user_financial_profiles`) tanto para el proceso de login (que la inicializa) como para la pantalla de Configuración (que la edita), evitando dos rutas de escritura independientes sobre el mismo dato.
