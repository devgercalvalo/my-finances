# Mis Finanzas

# API Specification

## Goals

**Archivo:** `docs/04-api/goals.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para crear, consultar, editar metas financieras, registrar aportaciones y cambiar su estado.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET   /api/v1/goals
POST  /api/v1/goals
GET   /api/v1/goals/{goalId}
PATCH /api/v1/goals/{goalId}
POST  /api/v1/goals/{goalId}/contributions
POST  /api/v1/goals/{goalId}/pause
POST  /api/v1/goals/{goalId}/reactivate
POST  /api/v1/goals/{goalId}/complete
POST  /api/v1/goals/{goalId}/cancel
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/goals`

**Query params:** `status` (`ACTIVE`, `PAUSED`, `COMPLETED`, `CANCELLED`).

**Respuesta 200**

```json
{
  "data": [
    {
      "goalId": "g5f1...",
      "name": "Fondo de emergencia",
      "goalType": "EMERGENCY_FUND",
      "targetAmount": "300000.00",
      "accumulatedAmount": "125000.00",
      "progressPercentage": 41.7,
      "targetDate": "2027-06-30",
      "priority": "HIGH",
      "status": "ACTIVE"
    }
  ]
}
```

`accumulatedAmount` y `progressPercentage` siempre se calculan desde las aportaciones registradas (RN-GOL-004).

---

# 4. `POST /api/v1/goals`

**Entrada**

```json
{
  "name": "Fondo de emergencia",
  "goalType": "EMERGENCY_FUND",
  "targetAmount": "300000.00",
  "currency": "MXN",
  "targetDate": "2027-06-30",
  "priority": "HIGH"
}
```

**Errores**

| Código | `error.code`       | Caso                                                           |
| ------ | ------------------ | -------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR` | Falta un campo obligatorio o `targetAmount <= 0` (RN-GOL-002). |

---

# 5. `PATCH /api/v1/goals/{goalId}`

Edita nombre, descripción, monto objetivo, fecha objetivo o prioridad. No modifica aportaciones existentes.

---

# 6. `POST /api/v1/goals/{goalId}/contributions`

Vincula una transacción real como aportación (RN-GOL-005).

**Entrada**

```json
{
  "transactionId": "t9a1...",
  "amount": "10000.00",
  "contributionDate": "2026-08-15"
}
```

**Errores**

| Código | `error.code`                 | Caso                                                          |
| ------ | ---------------------------- | ------------------------------------------------------------- |
| 404    | `TRANSACTION_NOT_FOUND`      | La transacción no existe o es ajena.                          |
| 422    | `AMOUNT_EXCEEDS_TRANSACTION` | El monto supera lo disponible de la transacción (RN-GOL-006). |
| 422    | `CURRENCY_MISMATCH`          | La moneda no coincide con la de la meta.                      |

**Respuesta 201**

```json
{ "contributionId": "gc31..." }
```

---

# 7. `POST /api/v1/goals/{goalId}/pause`

Cambia el estado a `PAUSED`. La meta deja de mostrarse entre las activas del Dashboard (RN-GOL-009).

---

# 8. `POST /api/v1/goals/{goalId}/reactivate`

Regresa una meta pausada a `ACTIVE`.

---

# 9. `POST /api/v1/goals/{goalId}/complete`

Marca la meta como `COMPLETED`. Puede invocarse manualmente aunque el acumulado no haya llegado al 100%, o automáticamente cuando sí lo alcanza.

---

# 10. `POST /api/v1/goals/{goalId}/cancel`

Cambia el estado a `CANCELLED`, conservando el historial de aportaciones (RN-GOL-008).

---

# 11. Server Actions equivalentes

| Server Action                | Endpoint equivalente                        |
| ---------------------------- | ------------------------------------------- |
| `createGoalAction`           | `POST /api/v1/goals`                        |
| `updateGoalAction`           | `PATCH /api/v1/goals/{goalId}`              |
| `registerContributionAction` | `POST /api/v1/goals/{goalId}/contributions` |
| `pauseGoalAction`            | `POST /api/v1/goals/{goalId}/pause`         |
| `reactivateGoalAction`       | `POST /api/v1/goals/{goalId}/reactivate`    |
| `completeGoalAction`         | `POST /api/v1/goals/{goalId}/complete`      |
| `cancelGoalAction`           | `POST /api/v1/goals/{goalId}/cancel`        |

---

# 12. Reglas de negocio aplicadas

Aplica RN-GOL-001 a RN-GOL-010 de `docs/03-features/goals.md`. En particular, toda aportación debe referenciar una transacción real y confirmada (RN-GOL-005); esta API nunca acepta una aportación "manual" sin transacción de respaldo.

---

# 13. Documentos relacionados

- `docs/03-features/goals.md`
- `docs/01-domain/goals.md`
- `docs/04-api/transactions.md`
- `docs/05-ui/goals.md`

---

# 14. Impacto en el producto

Este contrato asegura que el progreso de una meta nunca pueda inflarse artificialmente: toda aportación queda atada, de forma verificable, a una operación financiera real.
