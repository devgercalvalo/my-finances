# Mis Finanzas

# API Specification

## Assets

**Archivo:** `docs/04-api/assets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para registrar activos, actualizar su valuación y consultar su historial.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET   /api/v1/assets
POST  /api/v1/assets
GET   /api/v1/assets/{assetId}
PATCH /api/v1/assets/{assetId}
POST  /api/v1/assets/{assetId}/valuations
GET   /api/v1/assets/{assetId}/valuations
POST  /api/v1/assets/{assetId}/sell
POST  /api/v1/assets/{assetId}/dispose
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/assets`

**Query params:** `status` (`ACTIVE`, `SOLD`, `DISPOSED`), `assetType`.

**Respuesta 200**

```json
{
  "data": [
    {
      "assetId": "as21...",
      "name": "Casa Familiar",
      "assetType": "REAL_ESTATE",
      "currency": "MXN",
      "currentValue": "3250000.00",
      "lastValuationDate": "2026-06-01",
      "status": "ACTIVE"
    }
  ]
}
```

`currentValue` corresponde siempre a la valuación más reciente (RN-AST-002); no es un campo editable directamente.

---

# 4. `POST /api/v1/assets`

**Entrada**

```json
{
  "name": "Casa Familiar",
  "assetType": "REAL_ESTATE",
  "currency": "MXN",
  "acquisitionDate": "2019-03-10",
  "acquisitionValue": "2800000.00",
  "initialValue": "3250000.00",
  "initialValuationDate": "2026-06-01"
}
```

Crea el activo junto con su primera valuación (`initialValue`/`initialValuationDate`).

**Errores**

| Código | `error.code`       | Caso                        |
| ------ | ------------------ | --------------------------- |
| 400    | `VALIDATION_ERROR` | Falta un campo obligatorio. |
| 422    | `INVALID_VALUE`    | `initialValue` negativo.    |

---

# 5. `GET /api/v1/assets/{assetId}`

Detalle del activo con su valor vigente.

---

# 6. `PATCH /api/v1/assets/{assetId}`

Edita nombre, descripción o tipo. No modifica el historial de valuaciones (RN-AST-003).

---

# 7. `POST /api/v1/assets/{assetId}/valuations`

**Entrada**

```json
{
  "valuationDate": "2026-08-01",
  "value": "3400000.00",
  "source": "MARKET",
  "notes": "Avalúo actualizado"
}
```

Agrega una nueva valuación sin sobrescribir las anteriores (RN-AST-003).

**Respuesta 201**

```json
{ "valuationId": "av55..." }
```

---

# 8. `GET /api/v1/assets/{assetId}/valuations`

Devuelve el historial completo de valuaciones, ordenado por fecha descendente.

---

# 9. `POST /api/v1/assets/{assetId}/sell`

Marca el activo como `SOLD` (RN-AST-004). Deja de sumar al patrimonio vigente, conservando su historial.

---

# 10. `POST /api/v1/assets/{assetId}/dispose`

Marca el activo como `DISPOSED`.

---

# 11. Server Actions equivalentes

| Server Action             | Endpoint equivalente                       |
| ------------------------- | ------------------------------------------ |
| `createAssetAction`       | `POST /api/v1/assets`                      |
| `updateAssetAction`       | `PATCH /api/v1/assets/{assetId}`           |
| `registerValuationAction` | `POST /api/v1/assets/{assetId}/valuations` |
| `markAssetAsSoldAction`   | `POST /api/v1/assets/{assetId}/sell`       |
| `disposeAssetAction`      | `POST /api/v1/assets/{assetId}/dispose`    |

---

# 12. Reglas de negocio aplicadas

Aplica RN-AST-001 a RN-AST-007 de `docs/03-features/assets.md`. En particular, esta API nunca permite editar ni eliminar una valuación existente (RN-AST-003): toda corrección de valor requiere una nueva valuación.

---

# 13. Documentos relacionados

- `docs/03-features/assets.md`
- `docs/01-domain/assets.md`
- `docs/04-api/liabilities.md`
- `docs/05-ui/assets.md`

---

# 14. Impacto en el producto

Este contrato preserva la trazabilidad completa del valor patrimonial del usuario: ninguna corrección de valor borra información previa, lo que permite reconstruir la evolución de un activo en cualquier momento.
