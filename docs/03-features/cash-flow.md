# Mis Finanzas

# Feature Specification

## Flujo de efectivo

**Archivo:** `docs/03-features/cash-flow.md`
**Versión:** 1.0
**Estado:** Draft — redactada por el agente, decisión explícita del usuario ("interpreto yo y construyo") ante una ambigüedad real: el roadmap (`docs/00-product/roadmap.md`, Fase 2) lista "Flujo de efectivo" junto a Comparativos/Tendencias/Salud financiera (todos en Insights), pero `docs/02-architecture/folder-structure.md`, sección 16, asigna "Flujo de efectivo" a las responsabilidades del Bounded Context **Money**, no de Insights. Esta doc resuelve la ambigüedad seleccionando la interpretación más simple, útil y menos arriesgada, y la ubica en Money por ser la fuente que la arquitectura ya designó.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

Ninguna pantalla existente muestra el saldo de una cuenta **después de cada movimiento** — Accounts solo muestra el saldo vigente; Reports y Tendencias son agregados que nunca bajan al nivel de "aquí está tu saldo en este momento exacto del tiempo". Flujo de efectivo llena ese hueco: un estado de cuenta tipo chequera, con saldo corriente movimiento por movimiento, para una cuenta específica.

> **¿Cómo llegó mi saldo a ser lo que es hoy, movimiento por movimiento?**

---

# 2. Propósito funcional

Flujo de efectivo permitirá al usuario, para una cuenta específica:

- Ver cada movimiento confirmado en orden cronológico.
- Ver el saldo resultante de la cuenta inmediatamente después de cada movimiento (no solo el saldo final).
- Filtrar por un rango de fechas, sin perder la continuidad del saldo corriente (RN-CASHFLOW-002).

---

# 3. Alcance del MVP

- Pantalla por cuenta: `/accounts/[accountId]/cash-flow`, enlazada desde el detalle de la cuenta (`/accounts/[accountId]`).
- Selector de rango de fechas (por defecto, el mes actual — mismo criterio que Reports/Dashboard).
- Por cada movimiento: fecha, descripción de la transacción que lo originó, tipo, monto firmado, saldo corriente después de aplicarlo.
- El saldo corriente es siempre el saldo real de la cuenta en ese punto del tiempo, no un saldo relativo al rango filtrado (RN-CASHFLOW-002) — evita que cambiar el filtro de fechas haga parecer que el saldo "empieza en cero".

---

# 4. Fuera de alcance

- Vista consolidada multi-cuenta (eso ya lo cubren Dashboard/Reports/Tendencias a nivel agregado).
- Proyección de flujo de efectivo futuro — Fase 6 (Intelligence), análisis predictivo.
- Exportación (Reports ya cubre exportar el historial de transacciones a CSV; duplicarlo aquí no aporta).
- Edición o reversa de movimientos desde esta pantalla (ya existen en `/transactions/[transactionId]`).

---

# 5. Reglas de negocio

## RN-CASHFLOW-001

Se muestran únicamente movimientos en estado `CONFIRMED` de la cuenta, ordenados por fecha de operación y, para desempatar movimientos del mismo día, por su orden de creación — el mismo criterio de orden que ya usa el saldo derivado de la cuenta (RN-ACC-003).

## RN-CASHFLOW-002

El saldo corriente de cada movimiento es la suma de **todos** los movimientos `CONFIRMED` de la cuenta hasta ese punto (cronológicamente), sin importar si esos movimientos anteriores caen fuera del rango de fechas filtrado. El primer movimiento visible en un rango filtrado muestra el saldo real de la cuenta en ese momento, no el monto de ese movimiento aislado.

## RN-CASHFLOW-003

El usuario únicamente podrá consultar el flujo de efectivo de sus propias cuentas.

---

# 6. Integración

Flujo de efectivo vive en Money (`src/modules/money/accounts/`) y consulta `financial_movements`/`financial_transactions` directamente — mismo criterio ya establecido en este proyecto de que, dentro de un mismo Bounded Context, un módulo puede consultar las tablas de otro módulo hermano sin pasar por una API pública intermedia (Accounts ya consulta `financial_movements` para el saldo derivado, RN-ACC-003).

---

# 7. Estados vacíos

## Sin movimientos en el rango

```text
No encontramos movimientos en este rango de fechas para esta cuenta.

Intenta ampliar el periodo seleccionado.
```

---

# 8. Criterios de aceptación

## CA-CASHFLOW-001

El usuario puede ver, para una cuenta, cada movimiento confirmado junto con el saldo resultante después de aplicarlo.

## CA-CASHFLOW-002

Cambiar el rango de fechas nunca hace que el saldo corriente mostrado se vea como si la cuenta hubiera empezado en cero al inicio del rango.

## CA-CASHFLOW-003

Un usuario no puede consultar el flujo de efectivo de una cuenta de otro usuario.

---

# 9. Documentos relacionados

- `docs/03-features/accounts.md`
- `docs/03-features/transactions.md`
- `docs/03-features/reports.md`
- `docs/00-product/roadmap.md` (Fase 2)

---

# 10. Impacto en el producto

Flujo de efectivo completa la Fase 2 del roadmap con la única pieza que faltaba, y cierra un hueco real del producto: ninguna pantalla anterior respondía "¿cuál era mi saldo justo después de este movimiento?", solo "¿cuál es mi saldo ahora?" o "¿cuánto gasté/gané en este periodo?".
