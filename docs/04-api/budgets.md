# Mis Finanzas

# API Specification

## Budgets

**Archivo:** `docs/04-api/budgets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para crear, consultar, editar, desactivar y duplicar presupuestos.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET   /api/v1/budgets
POST  /api/v1/budgets
GET   /api/v1/budgets/{budgetId}
PATCH /api/v1/budgets/{budgetId}
POST  /api/v1/budgets/{budgetId}/deactivate
POST  /api/v1/budgets/{budgetId}/duplicate
```

Todos requieren sesión válida.

---

# 3. `GET /api/v1/budgets`

Lista los presupuestos del usuario, con su consumo ya calculado.

**Query params**

| Parámetro | Tipo   | Descripción                             |
| --------- | ------ | --------------------------------------- |
| `period`  | string | `YYYY-MM` (por defecto, el mes actual). |
| `status`  | string | `ACTIVE` \| `INACTIVE` \| `COMPLETED`.  |

**Respuesta 200**

```json
{
  "data": [
    {
      "budgetId": "bu12...",
      "name": "Alimentación",
      "categoryIds": ["c1a2..."],
      "periodStart": "2026-08-01",
      "periodEnd": "2026-08-31",
      "amount": "8000.00",
      "consumedAmount": "5750.00",
      "availableAmount": "2250.00",
      "consumedPercentage": 71.9,
      "warningPercentage": 80,
      "status": "ACTIVE"
    }
  ]
}
```

`consumedAmount`, `availableAmount` y `consumedPercentage` siempre se calculan en el servidor (RN-BUD-005); no existen como campos de entrada.

---

# 4. `POST /api/v1/budgets`

**Entrada**

```json
{
  "name": "Alimentación",
  "categoryIds": ["c1a2..."],
  "periodStart": "2026-08-01",
  "periodEnd": "2026-08-31",
  "amount": "8000.00",
  "warningPercentage": 80
}
```

**Errores**

| Código | `error.code`             | Caso                                        |
| ------ | ------------------------ | ------------------------------------------- |
| 400    | `VALIDATION_ERROR`       | Falta un campo obligatorio o `amount <= 0`. |
| 422    | `NO_CATEGORIES`          | `categoryIds` vacío (RN-BUD-002).           |
| 422    | `CATEGORY_TYPE_MISMATCH` | Alguna categoría no es de tipo `EXPENSE`.   |
| 404    | `CATEGORY_NOT_FOUND`     | Alguna categoría no existe o es ajena.      |

---

# 5. `GET /api/v1/budgets/{budgetId}`

Devuelve el detalle de un presupuesto con su consumo calculado.

---

# 6. `PATCH /api/v1/budgets/{budgetId}`

Edita nombre, monto, categorías o porcentaje de alerta. No recalcula ni altera el consumo de periodos ya cerrados (RN-BUD-007).

---

# 7. `POST /api/v1/budgets/{budgetId}/deactivate`

Desactiva el presupuesto; deja de calcular alertas para nuevas transacciones, conservando su historial (RN-BUD-006, RN-BUD-008 vía `docs/01-domain/budgets.md`).

---

# 8. `POST /api/v1/budgets/{budgetId}/duplicate`

Crea un nuevo presupuesto para un periodo distinto, copiando nombre, categorías, monto y porcentaje de alerta.

**Entrada**

```json
{ "periodStart": "2026-09-01", "periodEnd": "2026-09-30" }
```

**Respuesta 201**

```json
{ "budgetId": "bu13..." }
```

---

# 9. Server Actions equivalentes

| Server Action            | Endpoint equivalente                         |
| ------------------------ | -------------------------------------------- |
| `createBudgetAction`     | `POST /api/v1/budgets`                       |
| `updateBudgetAction`     | `PATCH /api/v1/budgets/{budgetId}`           |
| `deactivateBudgetAction` | `POST /api/v1/budgets/{budgetId}/deactivate` |
| `duplicateBudgetAction`  | `POST /api/v1/budgets/{budgetId}/duplicate`  |

---

# 10. Reglas de negocio aplicadas

Aplica RN-BUD-001 a RN-BUD-009 de `docs/03-features/budgets.md`. En particular, este contrato nunca acepta `consumedAmount` como entrada: siempre se calcula desde transacciones `EXPENSE` confirmadas (RN-BUD-005), consultadas vía los contratos públicos de Money (`docs/04-api/transactions.md`).

---

# 11. Documentos relacionados

- `docs/03-features/budgets.md`
- `docs/01-domain/budgets.md`
- `docs/04-api/categories.md`
- `docs/04-api/transactions.md`
- `docs/05-ui/budgets.md`

---

# 12. Impacto en el producto

Este contrato asegura que el consumo de un presupuesto sea siempre una cifra derivada y confiable, calculada de la misma forma sin importar qué pantalla o cliente la consulte.
