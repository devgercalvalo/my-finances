# Mis Finanzas

# Feature Specification

## Alertas

**Archivo:** `docs/03-features/alerts.md`
**Versión:** 1.0
**Estado:** Draft — redactada por el agente bajo la misma delegación explícita del usuario que `docs/03-features/monthly-comparison.md`, `docs/03-features/trends.md` y `docs/03-features/financial-health.md`. Ver ahí y en `CHANGELOG.md` la nota completa sobre esta decisión.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

**Alertas** es la última pieza de la Fase 2 construida en este incremento. Responde:

> **¿Hay algo que necesite mi atención ahora mismo?**

---

# 2. Propósito funcional

Alertas reunirá, en una sola pantalla, las señales que ya existen dispersas en otras pantallas del producto (un presupuesto cerca de su límite, un indicador de salud financiera en zona de riesgo) para que el usuario no tenga que visitarlas una por una para saber si algo requiere su atención.

---

# 3. Alcance del MVP — decisión de alcance explícita

El roadmap (`docs/00-product/roadmap.md`, Fase 2) lista "Alertas" sin más detalle. Ante esa ambigüedad, se define aquí el alcance más simple y menos arriesgado, en vez de inventar un subsistema de notificaciones completo:

**Alertas es una vista de solo lectura que combina señales ya calculadas por otros módulos — no introduce una entidad nueva, no persiste nada, no envía notificaciones (correo, push) y no tiene configuración de umbrales propia.** Cada alerta usa el umbral que su módulo de origen ya define:

| Origen                                                        | Condición                                           | Severidad   |
| ------------------------------------------------------------- | --------------------------------------------------- | ----------- |
| Budgets (`listBudgets`, presupuestos `ACTIVE` del mes actual) | `consumedPercentage >= warningPercentage` y `< 100` | Advertencia |
| Budgets                                                       | `consumedPercentage >= 100`                         | Crítica     |
| Salud financiera (`getFinancialHealth`)                       | Fondo de emergencia en nivel `LOW`                  | Advertencia |
| Salud financiera                                              | Fondo de emergencia en nivel `CRITICAL`             | Crítica     |
| Salud financiera                                              | Endeudamiento en nivel `HIGH`                       | Crítica     |

Fuera de alcance explícito de este MVP (ver sección 4): alertas configurables por el usuario, notificaciones fuera de la app, alertas basadas en Tendencias/Comparativo mensual (comportamiento anómalo), historial de alertas pasadas.

---

# 4. Fuera de alcance

- Notificaciones por correo, push o cualquier canal fuera de la app — no existe infraestructura de envío en el proyecto todavía (Fase 5, Automation).
- Umbrales configurables por el usuario (por ejemplo, "avísame si mi fondo de emergencia baja de X meses") — cada alerta usa el umbral que ya define su módulo de origen.
- Marcar alertas como leídas/descartadas o guardar un historial — al no persistir nada, la lista siempre refleja el estado actual, recalculada en cada visita.
- Alertas basadas en anomalías de gasto o tendencias (por ejemplo, "gastaste 40% más que el mes pasado en Restaurantes") — requeriría definir qué cuenta como anomalía, una decisión de producto que no se asume aquí.

---

# 5. Reglas de negocio

## RN-ALT-001

Una alerta de presupuesto se genera únicamente para presupuestos `ACTIVE` del periodo actual (mismo criterio que el bloque de Presupuestos del Dashboard, `docs/03-features/dashboard.md` sección 17).

## RN-ALT-002

Un presupuesto genera como máximo una alerta: "Excedido" si `consumedPercentage >= 100`, si no "Cerca del límite" si `consumedPercentage >= warningPercentage`. Nunca ambas a la vez para el mismo presupuesto.

## RN-ALT-003

Las alertas de Salud financiera reutilizan exactamente las clasificaciones de `docs/03-features/financial-health.md` (RN-HEALTH-003/004); Alertas no define sus propios umbrales.

## RN-ALT-004

Sin ninguna condición activa, la pantalla muestra un estado vacío positivo ("Todo en orden"), no una lista vacía sin explicación.

## RN-ALT-005

Las alertas se ordenan con las críticas primero.

## RN-ALT-006

El usuario únicamente podrá ver sus propias alertas.

---

# 6. Integración

Alertas no lee tablas de otros módulos directamente: combina `listBudgets` (Planning, contrato público) y `getFinancialHealth` (Insights). No es propietaria de ninguna información (`docs/02-architecture/folder-structure.md`, sección 19).

---

# 7. Estados vacíos

## Sin ninguna alerta activa

```text
Todo en orden.

No encontramos presupuestos cerca de su límite ni señales de riesgo en tu salud financiera.
```

---

# 8. Criterios de aceptación

## CA-ALT-001

El usuario ve una alerta por cada presupuesto `ACTIVE` del mes actual que esté cerca de su límite o excedido.

## CA-ALT-002

El usuario ve una alerta si su fondo de emergencia está en nivel Bajo o Crítico, o si su endeudamiento está en nivel Alto.

## CA-ALT-003

Sin ninguna condición activa, se muestra el estado vacío positivo (RN-ALT-004), no una lista vacía.

## CA-ALT-004

Las alertas críticas aparecen antes que las de advertencia.

---

# 9. Documentos relacionados

- `docs/03-features/budgets.md`
- `docs/03-features/financial-health.md`
- `docs/03-features/dashboard.md`

---

# 10. Impacto en el producto

Alertas cierra la Fase 2 del roadmap dándole al usuario un solo lugar para saber "¿necesito hacer algo ahora?", sin construir un motor de notificaciones que el producto no necesita todavía.
