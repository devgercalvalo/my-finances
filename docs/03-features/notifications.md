# Mis Finanzas

# Feature Specification

## Notifications

**Archivo:** `docs/03-features/notifications.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Notifications** define cómo Mis Finanzas comunica al usuario información que requiere su atención: presupuestos cerca de su límite, presupuestos excedidos, metas alcanzadas, y otras señales relevantes.

> **Actualización (1 de diciembre de 2026):** por decisión explícita del usuario, los **recordatorios de corte y pago de tarjetas de crédito** sí se envían como notificaciones push — ver `docs/03-features/credit-card-reminders.md`. Es la única excepción a RN-NOT-001/NOT-001/CA-NOT-001; el resto de este documento sigue vigente para los demás eventos.

> **Nota sobre alcance:** el MVP **no incluye** un centro de notificaciones, notificaciones push ni correos electrónicos automáticos. Esta funcionalidad, durante la Fase 1 (Control), se limita a señales visuales **dentro de las pantallas que el usuario ya está consultando** (Dashboard, Budgets, Goals). Un sistema de notificaciones más completo pertenece al contexto `Notifications` descrito como extensión futura en `docs/01-domain/bounded-contexts.md` (sección 10) y no se implementará sin una decisión explícita adicional.

---

# 2. Propósito funcional

Durante el MVP, Notifications (en su forma de señales visuales in-app) permitirá al usuario:

- Ver de un vistazo qué presupuestos están cerca de su límite o excedidos (ya cubierto por `docs/03-features/budgets.md`, sección 14).
- Ver recomendaciones y alertas en el Dashboard (ya cubierto por `docs/03-features/dashboard.md`, sección 14).
- Ver cuándo una meta fue alcanzada (ya cubierto por `docs/03-features/goals.md`, casos de uso).

Este documento existe para dejar explícito que estas señales **no requieren una infraestructura de notificaciones separada** durante el MVP, y para servir de referencia cuando se diseñe la versión completa.

---

# 3. Alcance del MVP

- Señales visuales dentro de Dashboard, Budgets y Goals (ya especificadas en sus respectivos documentos).
- Ninguna infraestructura de entrega (push, correo, SMS).
- Ninguna preferencia de notificaciones configurable por el usuario (no aplica: no hay nada que configurar todavía).

---

# 4. Fuera de alcance

No forman parte del MVP:

- Centro de notificaciones o bandeja de alertas histórica.
- Notificaciones push (navegador o móvil).
- Notificaciones por correo electrónico.
- Recordatorios programados (por ejemplo, "actualiza el saldo de tu hipoteca").
- Preferencias de canal de notificación por tipo de evento.
- Notificaciones en tiempo real (websockets/polling).

---

# 5. Concepto

Una notificación, en el sentido completo del término, es una comunicación proactiva que el sistema envía al usuario fuera del momento en que él decide abrir la aplicación.

Durante el MVP, Mis Finanzas no envía nada de forma proactiva. Toda señal (alerta de presupuesto, recomendación del Dashboard) solo es visible cuando el usuario abre la pantalla correspondiente. Esta es una limitación deliberada, no un descuido: evita construir infraestructura de entrega (colas, proveedores de correo/push, plantillas) antes de que el núcleo financiero (Money) esté validado.

---

# 6. Eventos que en el futuro podrían generar una notificación real

Documentados aquí únicamente como referencia para el diseño futuro, sin implementarse en el MVP:

```text
BudgetExceeded
BudgetNearLimit
GoalCompleted
GoalAtRisk
LargeUnusualExpenseDetected
LiabilityBalanceOutdated
```

Estos nombres provienen de los contratos conceptuales ya esbozados en `docs/01-domain/bounded-contexts.md` (sección 12) para Planning e Insights.

---

# 7. Reglas de negocio

## RN-NOT-001

Durante el MVP, ninguna señal se entrega fuera de las pantallas ya definidas (Dashboard, Budgets, Goals); no existen notificaciones push, por correo ni en tiempo real.

## RN-NOT-002

Ninguna señal visual modifica información financiera; únicamente informa (misma regla ya establecida para Budgets, BUD-003).

## RN-NOT-003

Cuando se diseñe el centro de notificaciones completo, deberá reutilizar los eventos ya identificados en `docs/01-domain/bounded-contexts.md` en vez de crear una taxonomía paralela.

---

# 8. Criterios de aceptación

## CA-NOT-001

El MVP no incluye ningún mecanismo de entrega proactiva (push, correo, SMS).

## CA-NOT-002

Todas las señales relevantes para el usuario (presupuestos, metas, recomendaciones) son visibles dentro de las pantallas ya especificadas en sus propios documentos de feature.

---

# 9. Riesgos

## Expectativa del usuario de recibir alertas proactivas

**Mitigación:** dejar claro en la interfaz (por ejemplo, en Settings o en un mensaje de onboarding) que las alertas se revisan al abrir la aplicación, mientras no exista un sistema de notificaciones proactivas.

## Construir infraestructura de notificaciones antes de necesitarla

**Mitigación:** este documento existe precisamente para evitar ese riesgo, delimitando el alcance del MVP de forma explícita.

---

# 10. Dependencias

Notifications (en su forma MVP) no introduce dependencias nuevas: reutiliza las señales ya definidas por Budgets, Goals y Dashboard.

---

# 11. Pruebas

No se requieren pruebas adicionales para el MVP más allá de las ya cubiertas por `docs/03-features/budgets.md`, `docs/03-features/goals.md` y `docs/03-features/dashboard.md`, dado que no existe infraestructura propia que probar.

---

# 12. Decisiones funcionales

## NOT-001

El MVP no incluye notificaciones push, por correo ni un centro de notificaciones.

## NOT-002

Toda señal relevante se muestra únicamente dentro de las pantallas que el usuario ya consulta activamente.

## NOT-003

El diseño futuro del contexto Notifications reutilizará los eventos ya identificados en `bounded-contexts.md` en vez de crear nomenclatura nueva.

---

# 13. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/03-features/dashboard.md`
- `docs/03-features/budgets.md`
- `docs/03-features/goals.md`
- `docs/03-features/liabilities.md`

---

# 14. Impacto en el producto

Este documento protege al proyecto de construir infraestructura de notificaciones antes de tiempo, manteniendo la promesa de simplicidad operativa del MVP: toda la inteligencia relevante ya vive en las pantallas que el usuario visita, sin necesidad de un canal adicional.
