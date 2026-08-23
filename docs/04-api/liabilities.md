# Mis Finanzas

# API Specification

## Liabilities

**Archivo:** `docs/04-api/liabilities.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para registrar pasivos, actualizar su saldo pendiente, asociarlos a activos, liquidarlos, y consultar el patrimonio neto consolidado.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET   /api/v1/liabilities
POST  /api/v1/liabilities
GET   /api/v1/liabilities/{liabilityId}
PATCH /api/v1/liabilities/{liabilityId}
POST  /api/v1/liabilities/{liabilityId}/balance
GET   /api/v1/liabilities/{liabilityId}/balance-history
POST  /api/v1/liabilities/{liabilityId}/link-asset
POST  /api/v1/liabilities/{liabilityId}/pay-off
POST  /api/v1/liabilities/{liabilityId}/cancel
GET   /api/v1/net-worth
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/liabilities`

**Query params:** `status` (`ACTIVE`, `PAID`, `CANCELLED`), `liabilityType`.

**Respuesta 200**

```json
{
  "data": [
    {
      "liabilityId": "li41...",
      "name": "Hipoteca — Casa Familiar",
      "liabilityType": "MORTGAGE",
      "currency": "MXN",
      "outstandingBalance": "1850000.00",
      "lastBalanceDate": "2026-08-01",
      "relatedAssetId": "as21...",
      "status": "ACTIVE"
    }
  ]
}
```

Las tarjetas de crédito nunca aparecen en este listado (RN-LIA-006): su deuda se consulta en `docs/04-api/accounts.md`.

---

# 4. `POST /api/v1/liabilities`

**Entrada**

```json
{
  "name": "Hipoteca — Casa Familiar",
  "liabilityType": "MORTGAGE",
  "currency": "MXN",
  "originalAmount": "2000000.00",
  "contractedOn": "2019-03-10",
  "estimatedPayoffDate": "2039-03-10",
  "initialBalance": "1900000.00",
  "initialBalanceDate": "2026-08-01",
  "relatedAssetId": "as21..."
}
```

Crea el pasivo junto con su primer registro de saldo.

**Errores**

| Código | `error.code`       | Caso                                    |
| ------ | ------------------ | --------------------------------------- |
| 400    | `VALIDATION_ERROR` | Falta un campo obligatorio.             |
| 422    | `NEGATIVE_BALANCE` | `initialBalance` negativo (RN-LIA-003). |
| 404    | `ASSET_NOT_FOUND`  | `relatedAssetId` no existe o es ajeno.  |

---

# 5. `GET /api/v1/liabilities/{liabilityId}`

Detalle del pasivo con su saldo pendiente vigente.

---

# 6. `PATCH /api/v1/liabilities/{liabilityId}`

Edita nombre, descripción, tipo o fecha estimada de liquidación. No modifica el historial de saldo.

---

# 7. `POST /api/v1/liabilities/{liabilityId}/balance`

Registra un nuevo saldo pendiente (RN-LIA-002, RN-LIA-004). Recordatorio: durante el MVP esta actualización es siempre manual (LIA-003, `docs/03-features/liabilities.md` sección 12), no derivada automáticamente de pagos en Money.

**Entrada**

```json
{
  "balanceDate": "2026-08-01",
  "outstandingBalance": "1820000.00",
  "source": "PAYMENT",
  "notes": "Pago mensual de agosto"
}
```

**Errores**

| Código | `error.code`       | Caso                                        |
| ------ | ------------------ | ------------------------------------------- |
| 422    | `NEGATIVE_BALANCE` | `outstandingBalance` negativo (RN-LIA-003). |

---

# 8. `GET /api/v1/liabilities/{liabilityId}/balance-history`

Historial completo de saldo, ordenado por fecha descendente.

---

# 9. `POST /api/v1/liabilities/{liabilityId}/link-asset`

Asocia (o reemplaza la asociación) del pasivo con un activo (RN-LIA-007).

**Entrada**

```json
{ "assetId": "as21..." }
```

---

# 10. `POST /api/v1/liabilities/{liabilityId}/pay-off`

Marca el pasivo como `PAID`. Se recomienda validar que el último saldo registrado sea cero, aunque la decisión final de invocar esta acción es del usuario (RN-LIA-005).

---

# 11. `POST /api/v1/liabilities/{liabilityId}/cancel`

Marca el pasivo como `CANCELLED`, conservando su historial (RN-LIA-008).

---

# 12. `GET /api/v1/net-worth`

Devuelve el patrimonio neto consolidado del usuario (`docs/03-features/liabilities.md`, sección 15).

**Respuesta 200**

```json
{
  "asOf": "2026-08-21",
  "liquidAccountBalances": "83420.00",
  "assetsValue": "3770000.00",
  "creditCardDebt": "6200.00",
  "liabilitiesBalance": "1820000.00",
  "netWorth": "1827220.00",
  "currency": "MXN"
}
```

Este endpoint combina datos de Money (saldos líquidos, deuda de tarjeta), Assets y Liabilities; no persiste un valor propio (es siempre calculado al vuelo o desde una proyección de lectura reconstruible).

---

# 13. Server Actions equivalentes

| Server Action                    | Endpoint equivalente                                |
| -------------------------------- | --------------------------------------------------- |
| `createLiabilityAction`          | `POST /api/v1/liabilities`                          |
| `updateLiabilityAction`          | `PATCH /api/v1/liabilities/{liabilityId}`           |
| `registerLiabilityBalanceAction` | `POST /api/v1/liabilities/{liabilityId}/balance`    |
| `linkLiabilityToAssetAction`     | `POST /api/v1/liabilities/{liabilityId}/link-asset` |
| `payOffLiabilityAction`          | `POST /api/v1/liabilities/{liabilityId}/pay-off`    |
| `cancelLiabilityAction`          | `POST /api/v1/liabilities/{liabilityId}/cancel`     |
| `getNetWorthQuery`               | `GET /api/v1/net-worth`                             |

---

# 14. Reglas de negocio aplicadas

Aplica RN-LIA-001 a RN-LIA-009 de `docs/03-features/liabilities.md`, y el modelo de cálculo de patrimonio neto de su sección 15, que combina Money, Assets y Liabilities sin duplicar conceptos (una tarjeta nunca es, a la vez, pasivo; una cuenta líquida nunca es, a la vez, activo manual).

---

# 15. Documentos relacionados

- `docs/03-features/liabilities.md`
- `docs/01-domain/liabilities.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/04-api/assets.md`
- `docs/04-api/accounts.md`
- `docs/05-ui/liabilities.md`

---

# 16. Impacto en el producto

`GET /api/v1/net-worth` es el endpoint que le da al Dashboard su indicador patrimonial más importante; su corrección depende directamente de que este contrato nunca permita duplicar tarjetas de crédito ni cuentas líquidas como conceptos manuales adicionales.
