# Mis Finanzas

# Feature Specification

## Tendencias

**Archivo:** `docs/03-features/trends.md`
**Versión:** 1.0
**Estado:** Draft — redactado por el agente bajo delegación explícita del usuario ("quiero que tú tomes las decisiones y me entregues el proyecto funcionando", reafirmada en incrementos posteriores con "continua con el desarrollo"), no por el equipo de producto original. Mismo criterio de origen que `docs/03-features/monthly-comparison.md` — ver ahí y en `CHANGELOG.md` la nota completa sobre esta decisión.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

**Tendencias** es la segunda pieza de la Fase 2 del roadmap ("Analysis") construida en este incremento, después del Comparativo mensual (que solo compara dos meses). Responde una pregunta que ni el Comparativo mensual (dos periodos) ni Reports (un solo rango, sin desglose por mes) contestan:

> **¿Cómo ha evolucionado mi dinero en los últimos meses, no solo respecto al mes pasado?**

---

# 2. Propósito funcional

Tendencias permitirá al usuario:

- Ver ingresos, gastos y ahorro de varios meses consecutivos, uno junto al otro.
- Detectar visualmente si una cifra sube, baja o se mantiene estable a lo largo del tiempo.

---

# 3. Alcance del MVP

- Selector de cuántos meses consecutivos ver: 6, 12 o 24 (mismo tope de 24 que Reports, `docs/03-features/reports.md` sección 10, por la misma razón de rendimiento).
- Selector del mes final del rango (por defecto, el mes actual); los meses anteriores se calculan automáticamente hacia atrás.
- Para cada mes: ingresos, gastos y ahorro (mismas reglas de cálculo que Dashboard/Reports/Comparativo mensual).
- Visualización simple (barras) de ingresos vs. gastos por mes, más una tabla con las cifras exactas.

---

# 4. Fuera de alcance

No forman parte de este incremento:

- Tendencia desglosada por categoría (solo el total de ingresos/gastos/ahorro; ver una categoría específica a través del tiempo queda para un incremento posterior).
- Proyecciones o pronósticos hacia el futuro — eso es Fase 6 (Intelligence), "Análisis predictivo".
- Tendencia de patrimonio neto — ya existe `/wealth` con el patrimonio vigente; una vista histórica de esa cifra es una funcionalidad distinta, no incluida aquí.
- Periodos personalizados que no sean meses calendario completos (a diferencia de Reports, que sí permite cualquier rango) — cada punto de Tendencias es siempre un mes calendario completo.

---

# 5. Concepto

Tendencias reutiliza exactamente las mismas reglas de cálculo que el Dashboard, Reports y el Comparativo mensual (RN-DASH-004/005, RN-REP-001/002, RN-CMP-001/002): solo transacciones `CONFIRMED`, y transferencias/pagos de tarjeta nunca cuentan como ingreso ni gasto. La diferencia es que calcula esas cifras para varios meses consecutivos en vez de uno o dos.

---

# 6. Flujo de consulta

```text
Usuario abre Tendencias
        │
        ▼
Selecciona cuántos meses ver (6/12/24) y el mes final (por defecto: el actual)
        │
        ▼
Sistema calcula los N meses calendario consecutivos que terminan en ese mes
        │
        ▼
Calcula ingresos/gastos/ahorro de cada uno de esos meses
        │
        ▼
Muestra la evolución en barras y en una tabla
```

---

# 7. Información mostrada

```text
        Ene    Feb    Mar    Abr    May    Jun
Ingr.  $18k   $19k   $17k   $20k   $19k   $20k   ███████
Gasto  $12k   $14k   $11k   $15k   $13k    $6.5k  ███
```

---

# 8. Casos de uso

## Consultar la tendencia de los últimos N meses

Calcula y muestra ingresos/gastos/ahorro de cada uno de los N meses consecutivos que terminan en el mes seleccionado.

---

# 9. Reglas de negocio

## RN-TRD-001

Tendencias utiliza únicamente transacciones en estado `CONFIRMED` (mismo criterio que RN-DASH-003/RN-REP-001/RN-CMP-001).

## RN-TRD-002

Las transferencias y los pagos de tarjeta nunca se cuentan como ingreso ni como gasto (mismo criterio que RN-DASH-004/005, RN-REP-002, RN-CMP-002).

## RN-TRD-003

El usuario elige cuántos meses consecutivos ver: 6, 12 o 24. Un valor fuera de ese conjunto se normaliza a 6 (el valor por defecto), igual criterio que `normalizePeriod` ya usado en el resto del proyecto (ignorar silenciosamente un valor inválido y usar el default, en vez de rechazar la consulta).

## RN-TRD-004

Cada punto de la tendencia es un mes calendario completo; los N meses son siempre consecutivos y terminan en el mes seleccionado (por defecto, el actual).

## RN-TRD-005

El usuario únicamente podrá consultar la tendencia de su propia información financiera (mismo criterio que RN-REP-005/RN-CMP-006).

---

# 10. Validaciones

- El mes final debe tener el formato `YYYY-MM`; si no lo tiene, se usa el mes actual (`normalizePeriod`).
- La cantidad de meses debe ser 6, 12 o 24 (RN-TRD-003); cualquier otro valor se normaliza a 6.

---

# 11. Integración con Money

Tendencias no lee las tablas de Money directamente: calcula sus agregaciones mediante el mismo tipo de modelo de lectura optimizado que ya usan Dashboard, Reports y el Comparativo mensual (`docs/02-architecture/folder-structure.md`, sección 46), sin duplicar sus reglas de cálculo.

---

# 12. Estados vacíos

## Sin movimientos en ningún mes del rango

```text
No encontramos movimientos en este rango de meses.

Registra tu primer ingreso o gasto para empezar a ver tu tendencia.
```

---

# 13. Criterios de aceptación

## CA-TRD-001

El usuario puede elegir cuántos meses ver (6/12/24) y el mes final, y ver la evolución de ingresos/gastos/ahorro de esos meses.

## CA-TRD-002

Las cifras de cada mes excluyen transferencias y pagos de tarjeta, igual que el Dashboard.

## CA-TRD-003

Un usuario no puede consultar la tendencia de otro usuario.

---

# 14. Rendimiento

Las agregaciones de cada mes deben resolverse con consultas SQL agregadas, sin cargar el detalle completo de transacciones — mismo criterio que Dashboard, Reports y el Comparativo mensual. El tope de 24 meses (RN-TRD-003) existe por la misma razón que el tope de rango de Reports.

---

# 15. Riesgos

## Confusión con Reports y el Comparativo mensual

**Mitigación:** Reports es un solo rango sin desglose por mes; el Comparativo mensual son solo dos meses; Tendencias es la única de las tres pensada para ver evolución de varios meses a la vez. Pantalla propia (`/trends`).

---

# 16. Dependencias

Tendencias depende de:

- Authentication.
- Transactions (solo lectura, vía el mismo tipo de modelo de lectura que usan Dashboard, Reports y el Comparativo mensual).

No depende de Categories (el MVP no desglosa por categoría, sección 4), Budgets, Goals, Assets ni Liabilities.

---

# 17. Pruebas

## Integración

- Calcular la tendencia de varios meses con datos en algunos de ellos y no en otros (meses sin datos deben mostrar $0, no fallar ni omitirse).
- Exclusión de transferencias y pagos de tarjeta.
- Normalización de una cantidad de meses inválida al valor por defecto (6).

---

# 18. Decisiones funcionales

## TRD-001

Tendencias es una vista de consulta sobre datos de Money; no es propietaria de ninguna información — mismo criterio que Dashboard, Reports y el Comparativo mensual (Bounded Context Insights, `docs/02-architecture/folder-structure.md`, sección 19).

## TRD-002

Igual que el Comparativo mensual, se documenta en un solo archivo (no en tres como Reports) por no tener exportación ni Route Handler propio.

---

# 19. Documentos relacionados

- `docs/03-features/dashboard.md`
- `docs/03-features/reports.md`
- `docs/03-features/monthly-comparison.md`
- `docs/00-product/roadmap.md`

---

# 20. Impacto en el producto

Tendencias completa, junto con el Comparativo mensual y Reports, el trío de vistas históricas de la Fase 2: un rango arbitrario con detalle (Reports), dos meses lado a lado (Comparativo), y varios meses de evolución (Tendencias) — sin construir todavía el motor de proyecciones o alertas automáticas de incrementos posteriores.
