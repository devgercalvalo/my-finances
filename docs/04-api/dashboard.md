# Mis Finanzas

# API Specification

## Dashboard

**Archivo:** `docs/04-api/dashboard.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico del único endpoint de solo lectura que alimenta la pantalla principal de Mis Finanzas.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Decisión de diseño: un solo endpoint agregado

El Dashboard no orquesta múltiples llamadas del lado del cliente a `accounts`, `transactions`, `budgets`, `goals`, `assets` y `liabilities` por separado (DASH-002, `docs/03-features/dashboard.md`, sección 21: "las consultas deberán optimizarse para evitar múltiples llamadas innecesarias").

En su lugar, expone un único endpoint de lectura que internamente combina información de Money, Planning y Wealth mediante el modelo de lectura descrito en `docs/02-architecture/folder-structure.md` (sección 46, `insights/dashboard`). Este endpoint no es propietario de ningún dato; solo los consulta y los agrega.

---

# 3. Recurso

```text
GET /api/v1/dashboard
```

**Query params**

| Parámetro | Tipo   | Descripción                                                            |
| --------- | ------ | ---------------------------------------------------------------------- |
| `period`  | string | `YYYY-MM` (por defecto, el mes actual en la zona horaria del usuario). |

Requiere sesión válida.

---

# 4. Respuesta 200

```json
{
  "period": "2026-08",
  "summary": {
    "income": "48000.00",
    "expense": "31500.00",
    "savings": "16500.00",
    "currency": "MXN"
  },
  "financialState": {
    "availableBalance": "83420.00",
    "netWorth": "1827220.00",
    "debt": "145000.00"
  },
  "accounts": [
    {
      "accountId": "b1e4...",
      "name": "BBVA Nómina",
      "accountType": "BANK_ACCOUNT",
      "balance": "28500.00"
    },
    {
      "accountId": "hc99...",
      "name": "HSBC Crédito",
      "accountType": "CREDIT_CARD",
      "balance": "-6200.00"
    }
  ],
  "topCategories": [
    {
      "categoryId": "c1a2...",
      "name": "Alimentación",
      "amount": "5200.00",
      "percentage": 27
    }
  ],
  "budgets": [
    {
      "budgetId": "bu12...",
      "name": "Supermercado",
      "consumedPercentage": 78,
      "amount": "5000.00",
      "consumedAmount": "3900.00"
    }
  ],
  "goals": [
    {
      "goalId": "g5f1...",
      "name": "Viaje Japón",
      "progressPercentage": 42,
      "accumulatedAmount": "21000.00",
      "targetAmount": "50000.00"
    }
  ],
  "recentTransactions": [
    {
      "transactionId": "t9a1...",
      "description": "Amazon",
      "accountName": "HSBC Crédito",
      "amount": "-850.00",
      "operationDate": "2026-08-18"
    }
  ],
  "recommendations": [
    {
      "code": "BUDGET_NEAR_LIMIT",
      "message": "Tu presupuesto de entretenimiento está al 92%."
    }
  ]
}
```

---

# 5. Reglas de cálculo aplicadas

- `summary` excluye `TRANSFER` y `CREDIT_CARD_PAYMENT` (RN-DASH-004, RN-DASH-005).
- Todos los cálculos usan únicamente transacciones `CONFIRMED` (RN-DASH-003); las `REVERSED` no participan (RN-DASH-006).
- `financialState.netWorth` proviene de `GET /api/v1/net-worth` (`docs/04-api/liabilities.md`, sección 12), no se recalcula de forma distinta aquí.
- `budgets` y `goals` solo incluyen elementos en estado `ACTIVE`.
- `recommendations` se genera mediante reglas deterministas (RN-DASH-007: nunca modifican datos automáticamente).

---

# 6. Bloques vacíos

Si un bloque no tiene información suficiente (por ejemplo, sin presupuestos activos), su arreglo correspondiente se devuelve vacío (`[]`), no `null` ni ausente, para que la interfaz pueda mostrar su estado vacío correspondiente sin lógica adicional (RN-DASH-008).

---

# 7. Errores

| Código | `error.code`       | Caso                           |
| ------ | ------------------ | ------------------------------ |
| 401    | `UNAUTHORIZED`     | Sin sesión válida.             |
| 400    | `VALIDATION_ERROR` | `period` con formato inválido. |

---

# 8. Rendimiento

El objetivo (`docs/03-features/dashboard.md`, sección 21) es responder en menos de 2 segundos en condiciones normales. La implementación deberá agregar la información mediante consultas optimizadas (agregaciones SQL), no cargando agregados completos de dominio para un simple resumen.

---

# 9. Server Actions equivalentes

El Dashboard es de solo lectura; se consume principalmente desde un Server Component (`getDashboardQuery`), no desde una Server Action. El endpoint `GET /api/v1/dashboard` existe para un futuro cliente externo (por ejemplo, una app móvil) y para pruebas de integración.

---

# 10. Documentos relacionados

- `docs/03-features/dashboard.md`
- `docs/04-api/transactions.md`
- `docs/04-api/budgets.md`
- `docs/04-api/goals.md`
- `docs/04-api/liabilities.md`
- `docs/05-ui/dashboard.md`

---

# 11. Impacto en el producto

Este endpoint es, en la práctica, el contrato más visible de todo Mis Finanzas: condensa Money, Planning y Wealth en una sola respuesta pensada para responder, en segundos, la pregunta central del producto.
