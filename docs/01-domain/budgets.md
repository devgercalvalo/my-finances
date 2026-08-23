# Mis Finanzas

# Domain Document

## Budgets

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Budgets** representa la planificación del gasto del usuario para un periodo determinado.

Un presupuesto permite establecer límites financieros, monitorear el consumo y ayudar al usuario a mantener el control sobre sus gastos.

Los presupuestos no modifican transacciones ni saldos.

Su propósito es medir el comportamiento financiero frente a una planificación previamente definida.

---

# Definición

Un **Budget** representa un monto máximo que el usuario desea gastar durante un periodo específico.

Su función principal es comparar el gasto real contra el gasto planeado.

Los presupuestos son herramientas de control financiero y planeación.

---

# Responsabilidades

Un presupuesto es responsable de:

- Definir un límite de gasto.
- Establecer un periodo de vigencia.
- Asociarse a una o varias categorías.
- Calcular el gasto acumulado.
- Determinar el monto disponible.
- Medir desviaciones.
- Generar alertas cuando corresponda.

---

# No es responsabilidad de un presupuesto

Un presupuesto NO debe:

- Registrar transacciones.
- Modificar movimientos.
- Alterar saldos.
- Administrar categorías.
- Calcular patrimonio.
- Generar recomendaciones financieras.

---

# Alcance

Durante el MVP los presupuestos estarán asociados únicamente a categorías de gasto.

Ejemplos:

- Alimentación
- Transporte
- Entretenimiento
- Servicios

En versiones futuras podrán asociarse a:

- Cuentas específicas
- Grupos de categorías
- Centros de costo personales
- Proyectos
- Metas financieras

---

# Atributos conceptuales

Todo presupuesto posee al menos la siguiente información:

- Identificador
- Nombre
- Categoría asociada
- Periodo
- Monto presupuestado
- Gasto acumulado (calculado)
- Disponible (calculado)
- Estado
- Fecha de creación

---

# Periodos soportados

Durante el MVP se soportará:

## Mensual

Ejemplo:

Julio 2026

---

En futuras versiones podrán incorporarse:

- Semanal
- Quincenal
- Trimestral
- Anual
- Personalizado

---

# Estados

## ACTIVE

El presupuesto participa en el cálculo del consumo.

---

## INACTIVE

El presupuesto deja de monitorear nuevas transacciones.

El historial permanece disponible.

---

# Reglas de negocio

## RN-001

Todo presupuesto pertenece a un usuario.

---

## RN-002

Todo presupuesto deberá estar asociado al menos a una categoría.

---

## RN-003

Un presupuesto únicamente monitorea transacciones de tipo EXPENSE.

---

## RN-004

Los ingresos nunca consumirán un presupuesto.

---

## RN-005

Las transferencias nunca consumirán un presupuesto.

---

## RN-006

Los pagos de tarjeta no deberán consumir un presupuesto.

---

## RN-007

El gasto acumulado será calculado automáticamente a partir de las transacciones registradas.

Nunca será capturado manualmente.

---

## RN-008

El monto disponible será calculado como:

```text
Monto presupuestado
-
Gasto acumulado
```

---

## RN-009

Las modificaciones al presupuesto no alterarán transacciones históricas.

---

## RN-010

Un presupuesto podrá ser reutilizado en periodos posteriores mediante una copia o plantilla.

---

# Indicadores

Todo presupuesto deberá calcular al menos:

- Gasto acumulado
- Disponible
- Porcentaje consumido
- Días restantes
- Proyección de cierre (futura versión)

---

# Ejemplos

## Presupuesto mensual

```text
Categoría

Alimentación

↓

Monto

$8,000

↓

Gastado

$5,750

↓

Disponible

$2,250
```

---

## Presupuesto excedido

```text
Entretenimiento

↓

Presupuesto

$3,000

↓

Gastado

$3,850

↓

Estado

Excedido
```

---

# Alertas

Durante el MVP se contemplan los siguientes escenarios:

## Consumo mayor al 80%

El sistema podrá advertir que el presupuesto está próximo a agotarse.

---

## Presupuesto excedido

El sistema notificará que el gasto superó el monto planeado.

---

## Presupuesto sin movimientos

Podrá identificarse para detectar presupuestos innecesarios.

---

# Eventos del dominio

BudgetCreated

BudgetUpdated

BudgetActivated

BudgetDeactivated

BudgetExceeded

BudgetCompleted

---

# Relaciones

Un presupuesto:

- pertenece a un usuario.
- referencia una o varias categorías.
- consulta transacciones del contexto Money.
- es utilizado por Insights para generar recomendaciones.

Los presupuestos nunca serán propietarios de transacciones.

---

# Casos de uso

Crear presupuesto.

Editar presupuesto.

Desactivar presupuesto.

Consultar consumo.

Consultar histórico.

Duplicar presupuesto.

Consultar presupuestos activos.

---

# Casos futuros

En futuras versiones los presupuestos podrán soportar:

- múltiples categorías.
- presupuestos compartidos.
- presupuestos familiares.
- presupuestos por cuenta.
- presupuestos automáticos.
- presupuestos sugeridos mediante IA.
- presupuestos recurrentes.
- presupuestos por proyecto.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Los presupuestos son una herramienta de planeación.

Nunca alteran la información financiera.

---

## DD-002

El consumo de un presupuesto siempre será calculado.

Nunca almacenado manualmente.

---

## DD-003

Los presupuestos utilizan categorías como mecanismo de agrupación.

---

## DD-004

Los presupuestos dependen del contexto Money para obtener las transacciones.

No son propietarios de dicha información.

---

## DD-005

Un presupuesto puede existir aunque no tenga movimientos registrados.

---

# Impacto en el dominio

Budgets constituye uno de los principales agregados del contexto **Planning**.

Su función es proporcionar al usuario una referencia sobre el comportamiento esperado de sus gastos y comparar dicha planificación contra la realidad financiera.

La información generada por este contexto servirá como base para el cálculo de indicadores, recomendaciones e inteligencia financiera, sin modificar en ningún momento los datos financieros registrados en Money.
