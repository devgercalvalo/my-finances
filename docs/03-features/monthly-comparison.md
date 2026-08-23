# Mis Finanzas

# Feature Specification

## Comparativo mensual

**Archivo:** `docs/03-features/monthly-comparison.md`
**Versión:** 1.0
**Estado:** Draft — redactado por el agente bajo delegación explícita del usuario ("quiero que tú tomes las decisiones y me entregues el proyecto funcionando"), no por el equipo de producto original. Sigue el mismo alcance que el resto de `docs/03-features/`, pero su origen se deja registrado aquí y en `CHANGELOG.md` para no tratarlo como una decisión de producto pre-existente.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

El **Comparativo mensual** es la primera pieza de la Fase 2 del roadmap ("Analysis", `docs/00-product/roadmap.md`) construida sobre el producto ya completo de la Fase 1. Responde una pregunta que ni el Dashboard (siempre el mes actual, sin contexto histórico) ni Reports (un solo rango, sin comparar contra otro — explícitamente fuera de su alcance, `docs/03-features/reports.md` sección 4) contestan:

> **¿Este mes estoy mejor o peor que el mes pasado?**

---

# 2. Propósito funcional

El Comparativo mensual permitirá al usuario:

- Ver ingresos, gastos y ahorro del mes seleccionado junto a los del mes calendario inmediatamente anterior.
- Ver la variación absoluta y porcentual de cada cifra.
- Ver qué categorías de gasto subieron o bajaron más respecto al mes anterior.

---

# 3. Alcance del MVP

- Selector de mes (por defecto, el mes actual).
- Comparación exclusivamente contra el mes calendario inmediatamente anterior (RN-CMP-003).
- Resumen: ingresos/gastos/ahorro del mes actual vs. el anterior, con delta absoluto y variación porcentual.
- Comparativo de las categorías de gasto con mayor consumo del mes actual (mismo límite que el Dashboard: 6 — `docs/03-features/dashboard.md`), cada una con su monto del mes anterior y su variación.

---

# 4. Fuera de alcance

No forman parte de este incremento (quedan para cuando existan Tendencias/Salud financiera, también Fase 2 pero sin documentación propia todavía):

- Comparar contra un periodo no consecutivo (por ejemplo, el mismo mes del año anterior).
- Gráficas de tendencia multi-mes (más de dos periodos a la vez) — eso es la funcionalidad "Tendencias" del roadmap, distinta de esta.
- Alertas automáticas cuando una variación supera un umbral — eso es "Alertas" del roadmap, distinta de esta.
- Indicadores de salud financiera (liquidez, endeudamiento) — "Salud financiera" del roadmap.

---

# 5. Concepto

El comparativo reutiliza exactamente las mismas reglas de cálculo que el Dashboard y Reports (RN-DASH-004/005 y RN-REP-001/002): solo transacciones `CONFIRMED`, y transferencias/pagos de tarjeta nunca cuentan como ingreso ni gasto. La única diferencia es que calcula esas mismas cifras dos veces — una por cada mes — y las presenta una junto a la otra.

---

# 6. Flujo de consulta

```text
Usuario abre Comparativo mensual
        │
        ▼
Selecciona un mes (por defecto: el actual)
        │
        ▼
Sistema calcula el mes seleccionado y el mes calendario anterior
        │
        ▼
Calcula ingresos/gastos/ahorro y gasto por categoría de ambos meses
        │
        ▼
Calcula delta absoluto y variación porcentual de cada cifra
        │
        ▼
Muestra resumen comparado y categorías con mayor variación
```

---

# 7. Información mostrada

## Resumen comparado

```text
              Este mes      Mes anterior     Variación
Ingresos      $20,000       $18,500          +8%
Gastos        $6,500         $7,200          −10%
Ahorro        $13,500        $11,300         +19%
```

## Categorías con mayor variación

```text
Alimentación    $4,500  →  $3,000    +50%
Transporte      $2,000  →  $2,600    −23%
```

---

# 8. Casos de uso

## Consultar el comparativo de un mes

Calcula y muestra el resumen y el comparativo de categorías del mes seleccionado contra el mes calendario anterior.

---

# 9. Reglas de negocio

## RN-CMP-001

El comparativo utiliza únicamente transacciones en estado `CONFIRMED` (mismo criterio que RN-DASH-003/RN-REP-001).

## RN-CMP-002

Las transferencias y los pagos de tarjeta nunca se cuentan como ingreso ni como gasto (mismo criterio que RN-DASH-004/005 y RN-REP-002, ADR-002 sección 17).

## RN-CMP-003

El periodo de comparación es siempre el mes calendario inmediatamente anterior al mes seleccionado. No es configurable en este incremento.

## RN-CMP-004

La variación porcentual se calcula como `(actual − anterior) / |anterior| × 100`. Si el valor anterior es 0:

- Si el valor actual también es 0, la variación es 0%.
- Si el valor actual es distinto de 0, no existe una base de comparación válida: la variación se reporta como "sin dato" (`null`), nunca como un porcentaje inventado (por ejemplo, un "+100%" o "+∞%" arbitrarios).

## RN-CMP-005

El comparativo de categorías se limita a las categorías de gasto con mayor consumo del mes **actual** (máximo 6, igual que el Dashboard — RN-DASH-009), mostrando su monto del mes anterior aunque haya sido $0 (aplica RN-CMP-004 a su variación).

## RN-CMP-006

El usuario únicamente podrá consultar el comparativo de su propia información financiera (mismo criterio que RN-REP-005).

---

# 10. Validaciones

- El mes seleccionado debe tener el formato `YYYY-MM`; si no lo tiene, se usa el mes actual (mismo criterio que `normalizePeriod` en `src/shared/dates/month-period.ts`, ya usado por Dashboard y Budgets).

---

# 11. Integración con Money

El comparativo no lee las tablas de Money directamente: calcula sus agregaciones mediante el mismo tipo de modelo de lectura optimizado que ya usan Dashboard y Reports (`docs/02-architecture/folder-structure.md`, sección 46), sin duplicar sus reglas de cálculo (sección 46 de `folder-structure.md`: "Insights no deberá duplicar las reglas de cálculo de Money").

---

# 12. Estados vacíos

## Sin movimientos en ninguno de los dos meses

```text
No encontramos movimientos en este mes ni en el anterior.

Registra tu primer ingreso o gasto para empezar a comparar.
```

---

# 13. Criterios de aceptación

## CA-CMP-001

El usuario puede seleccionar un mes y ver su resumen comparado contra el mes calendario anterior.

## CA-CMP-002

El resumen comparado excluye transferencias y pagos de tarjeta, igual que el Dashboard.

## CA-CMP-003

Cuando el mes anterior no tiene datos para una cifra, la variación se muestra como "sin dato", nunca como un porcentaje inventado.

## CA-CMP-004

Un usuario no puede consultar el comparativo de otro usuario.

---

# 14. Rendimiento

Las dos agregaciones (mes actual y mes anterior) deben resolverse con consultas SQL agregadas, sin cargar el detalle completo de transacciones — mismo criterio que Dashboard y Reports.

---

# 15. Riesgos

## Confusión con Reports

**Mitigación:** Reports excluye explícitamente los comparativos de su alcance (`docs/03-features/reports.md`, sección 4); el Comparativo mensual vive en una pantalla propia (`/monthly-comparison` — nivel superior, igual convención que `/dashboard` y `/reports`, ambos también del Bounded Context Insights sin prefijo `/insights/` en la URL) para no mezclar ambos propósitos.

## Porcentajes engañosos con base cero

**Mitigación:** RN-CMP-004 — nunca se inventa un porcentaje cuando no existe una base de comparación válida.

---

# 16. Dependencias

El comparativo depende de:

- Authentication.
- Transactions (solo lectura, vía el mismo tipo de modelo de lectura que usan Dashboard y Reports).
- Categories (solo lectura).

No depende de Budgets, Goals, Assets ni Liabilities.

---

# 17. Pruebas

## Integración

- Calcular el comparativo de un mes con datos en ambos periodos.
- Variación "sin dato" cuando el mes anterior no tuvo movimientos.
- Exclusión de transferencias y pagos de tarjeta.
- Categorías con mayor variación, incluyendo una categoría sin gasto en el mes anterior.

---

# 18. Decisiones funcionales

## CMP-001

El Comparativo mensual es una vista de consulta sobre datos de Money; no es propietario de ninguna información — mismo criterio que Dashboard y Reports (Bounded Context Insights, `docs/02-architecture/folder-structure.md`, sección 19).

## CMP-002

A diferencia de Reports (tres documentos: feature/API/UI), este incremento se documenta en un solo archivo por ser una funcionalidad más pequeña y sin exportación ni Route Handler propio — desviación pragmática señalada aquí, no un cambio a la convención de `docs/02-architecture/folder-structure.md` sección 47.

---

# 19. Documentos relacionados

- `docs/03-features/dashboard.md`
- `docs/03-features/reports.md`
- `docs/00-product/roadmap.md`

---

# 20. Impacto en el producto

El Comparativo mensual le da al usuario la primera respuesta histórica del producto — "¿voy mejor o peor?" — sin construir todavía el motor de tendencias multi-mes ni de alertas automáticas que llegarán en incrementos posteriores de la Fase 2.
