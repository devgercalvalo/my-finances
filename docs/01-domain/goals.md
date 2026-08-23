# Mis Finanzas

# Domain Document

## Goals

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Goals** representa los objetivos financieros definidos por el usuario para alcanzar una meta económica en el futuro.

Las metas permiten planificar, medir y proyectar el progreso hacia objetivos específicos, ayudando al usuario a tomar mejores decisiones sobre su dinero.

Las metas no almacenan dinero.

Representan un objetivo financiero.

---

# Definición

Una **Goal** es un objetivo financiero compuesto por un monto objetivo, un horizonte de tiempo y un progreso calculado.

Su propósito es ayudar al usuario a transformar un deseo financiero en un plan medible.

Ejemplos:

- Fondo de emergencia
- Comprar una casa
- Comprar un automóvil
- Viajar
- Renovar la oficina
- Jubilación

---

# Responsabilidades

Una meta es responsable de:

- Definir un objetivo económico.
- Mantener un monto objetivo.
- Definir una fecha objetivo.
- Medir el progreso.
- Calcular el porcentaje de avance.
- Estimar el tiempo restante.
- Servir como base para simulaciones y proyecciones.

---

# No es responsabilidad de una meta

Una meta NO debe:

- Almacenar dinero.
- Modificar cuentas.
- Registrar transacciones.
- Administrar presupuestos.
- Calcular patrimonio.
- Ejecutar inversiones.

---

# Tipos de meta

Durante el MVP existirán metas generales.

Ejemplos:

- Ahorro
- Compra
- Viaje
- Educación
- Emergencia
- Retiro

En versiones futuras podrán existir tipos especializados con reglas propias.

---

# Atributos conceptuales

Toda meta posee al menos la siguiente información:

- Identificador
- Nombre
- Descripción
- Monto objetivo
- Fecha objetivo
- Prioridad
- Estado
- Monto acumulado (calculado)
- Porcentaje de avance (calculado)
- Fecha de creación

---

# Prioridad

Toda meta podrá clasificarse como:

LOW

MEDIA

HIGH

CRITICAL

La prioridad será utilizada por el módulo de Insights para generar recomendaciones.

---

# Estados

## ACTIVE

La meta continúa en seguimiento.

---

## COMPLETED

La meta fue alcanzada.

---

## PAUSED

La meta deja de actualizarse temporalmente.

---

## CANCELLED

La meta deja de formar parte de la planeación financiera.

El historial permanece disponible.

---

# Reglas de negocio

## RN-001

Toda meta pertenece a un usuario.

---

## RN-002

Toda meta debe tener un monto objetivo mayor a cero.

---

## RN-003

Toda meta debe tener una fecha objetivo.

---

## RN-004

El progreso de una meta será calculado automáticamente.

Nunca capturado manualmente.

---

## RN-005

Una meta podrá recibir múltiples aportaciones.

---

## RN-006

Las aportaciones no modificarán automáticamente los saldos de las cuentas.

Deberán originarse mediante transacciones del contexto Money.

---

## RN-007

Una meta podrá permanecer activa aunque no tenga aportaciones registradas.

---

## RN-008

Una meta completada conservará su historial.

---

## RN-009

Una meta cancelada nunca eliminará información histórica.

---

## RN-010

Una meta podrá reactivarse siempre que conserve su información.

---

# Cálculos

## Progreso

```text id="h6d0g6"
Progreso %

=

Monto acumulado

/

Monto objetivo
```

---

## Disponible por alcanzar

```text id="u0fpgv"
Monto objetivo

-

Monto acumulado
```

---

## Tiempo restante

Será calculado utilizando la fecha objetivo y la fecha actual.

---

# Indicadores

Toda meta deberá mostrar:

- Monto objetivo
- Monto acumulado
- Disponible por alcanzar
- Porcentaje de avance
- Tiempo restante
- Estado
- Prioridad

---

# Ejemplos

## Fondo de emergencia

```text id="m8f4ei"
Meta

$300,000

↓

Acumulado

$125,000

↓

Avance

41%
```

---

## Viaje

```text id="qwbmku"
Meta

$60,000

↓

Acumulado

$45,000

↓

Restante

$15,000
```

---

# Aportaciones

Las metas podrán recibir aportaciones identificables.

Una aportación representa una asignación financiera realizada por el usuario hacia una meta.

Las aportaciones deberán estar respaldadas por transacciones registradas en el sistema.

---

# Eventos del dominio

GoalCreated

GoalUpdated

GoalPaused

GoalCompleted

GoalCancelled

ContributionRegistered

---

# Relaciones

Una meta:

- pertenece a un usuario.
- puede recibir múltiples aportaciones.
- podrá relacionarse con cuentas en futuras versiones.
- podrá utilizar información de Money para validar aportaciones.
- será utilizada por Insights para generar recomendaciones.

---

# Casos de uso

Crear meta.

Editar meta.

Registrar aportación.

Consultar progreso.

Pausar meta.

Cancelar meta.

Completar meta.

Consultar historial.

---

# Casos futuros

En futuras versiones una meta podrá soportar:

- múltiples cuentas de ahorro.
- aportaciones automáticas.
- reglas de inversión.
- metas compartidas.
- metas familiares.
- simulaciones.
- escenarios financieros.
- sugerencias mediante IA.
- metas dependientes.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Las metas representan objetivos.

No representan dinero.

---

## DD-002

El progreso siempre será calculado.

Nunca capturado manualmente.

---

## DD-003

Las aportaciones deberán provenir de operaciones financieras reales.

---

## DD-004

Las metas podrán existir independientemente de las cuentas.

---

## DD-005

Las simulaciones nunca modificarán el estado real de una meta.

---

# Impacto en el dominio

Goals constituye uno de los agregados principales del contexto **Planning**.

Su función es ayudar al usuario a transformar objetivos financieros en planes medibles y alcanzables.

La información generada por este contexto será utilizada por Insights para calcular recomendaciones, proyecciones y escenarios financieros.

Las metas no modifican directamente el flujo financiero, sino que proporcionan dirección y contexto para la toma de decisiones.
