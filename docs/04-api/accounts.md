# Mis Finanzas

# API Specification

## Accounts

**Archivo:** `docs/04-api/accounts.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para crear, consultar, editar y archivar cuentas financieras.

Este documento asume las convenciones generales definidas en `docs/04-api/authentication.md` (sección 3): autenticación, formato de error, paginación y serialización de fechas/montos.

---

# 2. Recursos

```text
GET    /api/v1/accounts
POST   /api/v1/accounts
GET    /api/v1/accounts/{accountId}
PATCH  /api/v1/accounts/{accountId}
POST   /api/v1/accounts/{accountId}/archive
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/accounts`

Lista las cuentas del usuario autenticado.

**Query params**

| Parámetro | Tipo   | Descripción                                      |
| --------- | ------ | ------------------------------------------------ |
| `status`  | string | `ACTIVE` \| `INACTIVE` \| `ARCHIVED` (opcional). |
| `type`    | string | Tipo de cuenta (opcional).                       |
| `search`  | string | Texto libre sobre nombre/institución.            |

**Respuesta 200**

```json
{
  "data": [
    {
      "accountId": "b1e4...",
      "name": "BBVA Nómina",
      "accountType": "BANK_ACCOUNT",
      "currency": "MXN",
      "institutionName": "BBVA",
      "status": "ACTIVE",
      "balance": "28500.00"
    }
  ]
}
```

`balance` se calcula en el servidor a partir de movimientos confirmados (RN-ACC-003); nunca se lee de un campo almacenado.

---

# 4. `POST /api/v1/accounts`

Crea una nueva cuenta.

**Entrada**

```json
{
  "name": "BBVA Nómina",
  "accountType": "BANK_ACCOUNT",
  "currency": "MXN",
  "institutionName": "BBVA",
  "description": null,
  "openedOn": "2024-03-01"
}
```

**Respuesta 201**

```json
{ "accountId": "b1e4..." }
```

**Errores**

| Código | `error.code`           | Caso                                      |
| ------ | ---------------------- | ----------------------------------------- |
| 400    | `VALIDATION_ERROR`     | Falta `name`, `accountType` o `currency`. |
| 400    | `INVALID_CURRENCY`     | Código de moneda no cumple ISO 4217.      |
| 400    | `INVALID_ACCOUNT_TYPE` | Tipo fuera del catálogo permitido.        |

---

# 5. `GET /api/v1/accounts/{accountId}`

Devuelve el detalle de una cuenta, incluyendo su saldo actual.

**Errores**

| Código | `error.code` | Caso                                            |
| ------ | ------------ | ----------------------------------------------- |
| 404    | `NOT_FOUND`  | La cuenta no existe o pertenece a otro usuario. |

---

# 6. `PATCH /api/v1/accounts/{accountId}`

Edita nombre, institución, descripción o fecha de apertura.

**Entrada** (todos los campos opcionales, se envían solo los que cambian)

```json
{ "name": "BBVA Nómina Principal" }
```

**Restricciones**

- No permite modificar `accountType`, `currency` ni `userId` (RN-ACC-002).
- No permite modificar el saldo (no existe tal campo, ver sección 13 de `docs/01-domain/accounts.md`).

**Errores**

| Código | `error.code`       | Caso                        |
| ------ | ------------------ | --------------------------- |
| 404    | `NOT_FOUND`        | Cuenta inexistente o ajena. |
| 400    | `VALIDATION_ERROR` | Campo con formato inválido. |

---

# 7. `POST /api/v1/accounts/{accountId}/archive`

Archiva una cuenta (RN-ACC-004, RN-ACC-005). No la elimina físicamente.

**Respuesta 200**

```json
{ "accountId": "b1e4...", "status": "ARCHIVED" }
```

**Errores**

| Código | `error.code`       | Caso                         |
| ------ | ------------------ | ---------------------------- |
| 404    | `NOT_FOUND`        | Cuenta inexistente o ajena.  |
| 409    | `ALREADY_ARCHIVED` | La cuenta ya está archivada. |

---

# 8. Server Actions equivalentes

| Server Action                          | Endpoint equivalente                        |
| -------------------------------------- | ------------------------------------------- |
| `createAccountAction`                  | `POST /api/v1/accounts`                     |
| `updateAccountAction`                  | `PATCH /api/v1/accounts/{accountId}`        |
| `archiveAccountAction`                 | `POST /api/v1/accounts/{accountId}/archive` |
| `listAccountsQuery` (Server Component) | `GET /api/v1/accounts`                      |

Ambas vías invocan los mismos casos de uso de `src/modules/money/accounts/application/`; no existen dos implementaciones paralelas de las reglas de negocio.

---

# 9. Reglas de negocio aplicadas

Este contrato aplica RN-ACC-001 a RN-ACC-010 (`docs/03-features/accounts.md`). En particular:

- El saldo siempre se calcula desde movimientos confirmados; jamás se acepta ni se expone como campo editable (RN-ACC-003).
- Una cuenta con movimientos nunca se elimina físicamente vía esta API; solo existe la operación de archivado (RN-ACC-005).

---

# 10. Documentos relacionados

- `docs/03-features/accounts.md`
- `docs/01-domain/accounts.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/04-api/authentication.md`
- `docs/05-ui/accounts.md`

---

# 11. Impacto en el producto

Este contrato asegura que ninguna capa de presentación (web actual o un futuro cliente móvil) pueda leer o escribir un saldo directamente: el saldo siempre pasa por el mismo cálculo derivado, sin importar el canal de entrada.
