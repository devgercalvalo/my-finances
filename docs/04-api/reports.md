# Mis Finanzas

# API Specification

## Reports

**Archivo:** `docs/04-api/reports.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para consultar resúmenes financieros en un rango de fechas arbitrario y exportar el historial filtrado.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3).

---

# 2. Recursos

```text
GET /api/v1/reports/summary
GET /api/v1/reports/transactions.csv
```

Ambos requieren sesión válida.

---

# 3. `GET /api/v1/reports/summary`

**Query params**

| Parámetro    | Tipo   | Descripción                           |
| ------------ | ------ | ------------------------------------- |
| `from`       | date   | Obligatorio.                          |
| `to`         | date   | Obligatorio, no anterior a `from`.    |
| `accountId`  | string | Filtra por cuenta (opcional).         |
| `categoryId` | string | Filtra por categoría raíz (opcional). |

**Respuesta 200**

```json
{
  "range": { "from": "2026-01-01", "to": "2026-08-21" },
  "totals": {
    "income": "312000.00",
    "expense": "198500.00",
    "savings": "113500.00",
    "currency": "MXN"
  },
  "categoryBreakdown": [
    {
      "categoryId": "c1a2...",
      "name": "Alimentación",
      "amount": "42300.00",
      "percentage": 21.3
    }
  ]
}
```

Aplica las mismas exclusiones que el Dashboard: `TRANSFER` y `CREDIT_CARD_PAYMENT` no cuentan como ingreso ni gasto (RN-REP-002).

**Errores**

| Código | `error.code`      | Caso                                                                  |
| ------ | ----------------- | --------------------------------------------------------------------- |
| 400    | `INVALID_RANGE`   | `to` anterior a `from`.                                               |
| 400    | `RANGE_TOO_LARGE` | Rango mayor a 24 meses (sección 10 de `docs/03-features/reports.md`). |

---

# 4. `GET /api/v1/reports/transactions.csv`

Exporta, en formato CSV, el historial de transacciones que cumple los filtros indicados. Acepta los mismos parámetros de filtro que `GET /api/v1/transactions` (`docs/04-api/transactions.md`, sección 3).

**Encabezado del archivo**

```text
operation_date,description,category,account,type,amount,currency
```

**Respuesta 200**

```text
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="mis-finanzas-2026-01-01_2026-08-21.csv"
```

**Errores:** los mismos que `GET /api/v1/reports/summary`.

---

# 5. Reglas de negocio aplicadas

Aplica RN-REP-001 a RN-REP-005 de `docs/03-features/reports.md`. Este contrato no introduce reglas nuevas: reutiliza exactamente las mismas fuentes de verdad que `docs/04-api/transactions.md` y `docs/04-api/categories.md`.

---

# 6. Rendimiento

Ambos endpoints deben resolver `totals` y `categoryBreakdown` mediante agregaciones SQL, sin cargar el detalle completo de transacciones cuando solo se solicitan totales.

---

# 7. Documentos relacionados

- `docs/03-features/reports.md`
- `docs/04-api/transactions.md`
- `docs/04-api/categories.md`
- `docs/05-ui/reports.md`

---

# 8. Impacto en el producto

Este contrato le da al usuario una vía de escape controlada del resumen mensual del Dashboard, sin construir un motor de analítica separado del que ya usan Transactions y el propio Dashboard.
