# Mis Finanzas

# Feature Specification

## Salud financiera

**Archivo:** `docs/03-features/financial-health.md`
**Versión:** 1.0
**Estado:** Draft — redactada por el agente bajo la misma delegación explícita del usuario que `docs/03-features/monthly-comparison.md` y `docs/03-features/trends.md` ("continua con el desarrollo", reafirmado con "quiero que continues todo el desarrollo... no te detengas"). Ver ahí y en `CHANGELOG.md` la nota completa sobre esta decisión.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

**Salud financiera** es la tercera pieza de la Fase 2 construida en este incremento. Responde:

> **¿Estoy en una posición financiera sólida, o vulnerable ante un imprevisto?**

---

# 2. Propósito funcional

Salud financiera permitirá al usuario ver dos indicadores:

- **Fondo de emergencia**: cuántos meses de gasto podría cubrir con su saldo líquido actual si dejara de tener ingresos.
- **Endeudamiento**: cuántos meses de ingreso tomaría saldar toda su deuda actual.

---

# 3. Alcance del MVP

- Cálculo de ambos indicadores a partir de datos ya existentes (sin captura manual nueva).
- Clasificación de cada indicador en una etiqueta cualitativa (RN-HEALTH-003/004) además del número exacto.
- Pantalla única con ambos indicadores y una breve explicación de cómo se calculan.

---

# 4. Fuera de alcance

- Recomendaciones personalizadas o explicaciones automáticas ("cómo mejorar tu salud financiera") — Fase 6 (Intelligence).
- Indicadores adicionales de salud financiera (diversificación de inversiones, ratio de ahorro, etc.) — quedan para un incremento posterior si se necesitan.
- Alertas automáticas cuando estos indicadores empeoran — ver `docs/03-features/alerts.md` (construida en el mismo incremento, consume estos indicadores).

---

# 5. Reglas de negocio

## RN-HEALTH-001 — Fondo de emergencia

```text
Fondo de emergencia (meses) = Saldo líquido actual ÷ Gasto promedio mensual
```

- **Saldo líquido actual**: `liquidAccountBalances` de `getNetWorth` (Wealth) — cuentas que no son tarjeta de crédito.
- **Gasto promedio mensual**: promedio del gasto `CONFIRMED` (excluyendo transferencias y pagos de tarjeta, mismo criterio que RN-DASH-004/005) de los últimos 3 meses calendario, incluyendo el mes actual aunque esté incompleto (mismo criterio que el resto de Insights: el mes actual siempre participa tal como está).
- Si el gasto promedio es $0 (sin historial de gastos), el indicador se reporta como "sin datos" en vez de un número (división entre cero).

## RN-HEALTH-002 — Endeudamiento

```text
Endeudamiento (meses) = Deuda total ÷ Ingreso promedio mensual
```

- **Deuda total**: `creditCardDebt + liabilitiesBalance` de `getNetWorth`.
- **Ingreso promedio mensual**: promedio del ingreso `CONFIRMED` de los últimos 3 meses calendario, mismo criterio que arriba.
- Si la deuda total es $0, el indicador es 0 meses ("Sin deuda"), sin importar el ingreso.
- Si hay deuda pero el ingreso promedio es $0, el indicador se reporta como "sin datos".

## RN-HEALTH-003 — Clasificación del fondo de emergencia

Heurística estándar de finanzas personales (3-6 meses de gasto cubierto es el rango comúnmente recomendado como fondo de emergencia adecuado); no es una regla documentada previamente en `docs/`, se adopta aquí como criterio razonable:

| Meses cubiertos | Etiqueta |
| --------------- | -------- |
| < 1             | Crítico  |
| 1 a < 3         | Bajo     |
| 3 a < 6         | Adecuado |
| ≥ 6             | Sólido   |

## RN-HEALTH-004 — Clasificación del endeudamiento

Igual criterio que RN-HEALTH-003 (heurística razonable, no una regla documentada previamente):

| Meses de ingreso para saldar la deuda | Etiqueta  |
| ------------------------------------- | --------- |
| 0                                     | Sin deuda |
| < 3                                   | Bajo      |
| 3 a < 12                              | Moderado  |
| ≥ 12                                  | Alto      |

## RN-HEALTH-005

El usuario únicamente podrá consultar su propia salud financiera.

---

# 6. Integración

Salud financiera no lee tablas de Money/Wealth directamente: reutiliza `getNetWorth` (Wealth, contrato público ya existente) y su propia agregación de ingreso/gasto de los últimos 3 meses (mismo patrón de modelo de lectura que Dashboard/Reports/Comparativo mensual/Tendencias, `docs/02-architecture/folder-structure.md` sección 46).

---

# 7. Estados vacíos

## Sin gastos o sin ingresos en los últimos 3 meses

El indicador correspondiente se muestra como "Sin datos suficientes" en vez de un número o etiqueta.

---

# 8. Criterios de aceptación

## CA-HEALTH-001

El usuario ve su fondo de emergencia (en meses) y su clasificación cualitativa.

## CA-HEALTH-002

El usuario ve su endeudamiento (en meses de ingreso) y su clasificación cualitativa.

## CA-HEALTH-003

Sin gasto o ingreso promedio en los últimos 3 meses, el indicador correspondiente se muestra como "sin datos", nunca como un número inválido (`Infinity`, `NaN`).

## CA-HEALTH-004

Un usuario no puede consultar la salud financiera de otro usuario.

---

# 9. Documentos relacionados

- `docs/03-features/dashboard.md`
- `docs/03-features/trends.md`
- `docs/03-features/liabilities.md` (definición de `getNetWorth`)
- `docs/03-features/alerts.md`

---

# 10. Impacto en el producto

Salud financiera traduce cifras absolutas (saldo, deuda) en una pregunta que el usuario realmente se hace ("¿estoy bien o no?"), y sienta la base numérica que Alertas usará para avisar cuando estos indicadores empeoren.
