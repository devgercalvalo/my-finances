# Mis Finanzas

# Domain Document

## Movements

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Movements** representa el impacto financiero que una transacción produce sobre una o más cuentas.

Mientras una transacción describe el evento financiero, un movimiento representa el cambio concreto en el saldo de una cuenta.

Los movimientos constituyen la unidad mínima de afectación financiera dentro del sistema.

---

# Definición

Un **Movimiento** es el registro que representa la modificación del saldo de una cuenta como consecuencia de una transacción.

Los movimientos nunca existen de forma independiente.

Todo movimiento pertenece obligatoriamente a una única transacción.

Ejemplos:

- Un ingreso genera un movimiento positivo.
- Un gasto genera un movimiento negativo.
- Una transferencia genera dos movimientos.
- Un pago de tarjeta genera dos movimientos.
- Una reversa genera movimientos opuestos a la operación original.

---

# Responsabilidades

Un movimiento es responsable de:

- Afectar el saldo de una cuenta.
- Mantener el monto de la afectación.
- Registrar la dirección del movimiento.
- Conservar la referencia a la transacción que lo originó.
- Preservar la trazabilidad del historial financiero.

---

# No es responsabilidad de un movimiento

Un movimiento NO debe:

- Existir sin una transacción.
- Clasificar gastos.
- Calcular patrimonio.
- Mantener presupuestos.
- Interpretar información financiera.
- Generar recomendaciones.

---

# Naturaleza del movimiento

Todo movimiento representa una variación sobre una única cuenta.

Puede ser:

## Débito

Disminuye el saldo disponible de la cuenta.

Ejemplos:

- Compra.
- Transferencia enviada.
- Retiro.
- Pago.

---

## Crédito

Incrementa el saldo disponible de la cuenta.

Ejemplos:

- Nómina.
- Depósito.
- Transferencia recibida.
- Reembolso.

---

# Atributos conceptuales

Todo movimiento posee al menos la siguiente información:

- Identificador
- Cuenta
- Transacción
- Monto
- Tipo de afectación (Débito / Crédito)
- Fecha de la operación
- Estado
- Usuario propietario

---

# Estado

Los movimientos siempre reflejan el estado de su transacción.

Estados posibles:

## PENDING

Movimiento pendiente de confirmación.

---

## CONFIRMED

Movimiento confirmado y considerado para el cálculo del saldo.

---

## REVERSED

Movimiento revertido mediante una transacción de reversa.

Permanece disponible únicamente con fines históricos.

---

# Reglas de negocio

## RN-001

Todo movimiento pertenece exactamente a una transacción.

---

## RN-002

Todo movimiento afecta exactamente una cuenta.

---

## RN-003

Una cuenta puede contener múltiples movimientos.

---

## RN-004

Los movimientos confirmados participan en el cálculo del saldo.

---

## RN-005

Los movimientos pendientes no afectan los indicadores financieros hasta ser confirmados.

---

## RN-006

Un movimiento nunca podrá eliminarse.

---

## RN-007

La edición de un movimiento confirmado no está permitida.

Las correcciones deberán realizarse mediante nuevas transacciones.

---

## RN-008

Toda transferencia deberá generar dos movimientos:

- Débito en la cuenta origen.
- Crédito en la cuenta destino.

---

## RN-009

Todo pago de tarjeta deberá generar dos movimientos:

- Débito en la cuenta origen.
- Crédito en la cuenta de tipo CREDIT_CARD.

---

## RN-010

Los movimientos deberán conservar siempre la referencia a la transacción que los originó.

---

# Dirección del movimiento

El sistema utilizará una dirección financiera para representar la afectación sobre la cuenta.

## DEBIT

Representa una disminución del saldo.

Ejemplos:

- Compra.
- Retiro.
- Transferencia enviada.

---

## CREDIT

Representa un incremento del saldo.

Ejemplos:

- Depósito.
- Nómina.
- Transferencia recibida.

---

# Ejemplos

## Ingreso

```text
Transaction

Nómina

↓

Movement

Cuenta BBVA

+$25,000
```

---

## Gasto

```text
Transaction

Supermercado

↓

Movement

Cuenta BBVA

-$1,850
```

---

## Transferencia

```text
Transaction

Transferencia BBVA → Nu

↓

Movement

BBVA

-$5,000

↓

Movement

Nu

+$5,000
```

---

## Pago de tarjeta

```text
Transaction

Pago HSBC

↓

Movement

BBVA

-$3,200

↓

Movement

HSBC Crédito

+$3,200
```

---

## Compra con tarjeta

```text
Transaction

Amazon

↓

Movement

HSBC Crédito

-$1,450
```

---

# Cálculo de saldo

El saldo de una cuenta será obtenido mediante la suma algebraica de todos los movimientos confirmados.

```text
Saldo = Σ Movimientos Confirmados
```

No existirán procesos manuales de actualización de saldo.

---

# Eventos del dominio

MovementCreated

MovementConfirmed

MovementReversed

---

# Relaciones

Un movimiento:

- pertenece a una cuenta.
- pertenece a una transacción.
- pertenece indirectamente a un usuario.

Una cuenta puede contener miles de movimientos.

Una transacción puede generar múltiples movimientos.

---

# Casos de uso

Consultar movimientos de una cuenta.

Consultar movimientos de una transacción.

Consultar historial financiero.

Calcular saldo.

Consultar flujo de efectivo.

Generar estados de cuenta.

---

# Casos futuros

En futuras versiones un movimiento podrá incluir:

- referencia bancaria.
- identificador de conciliación.
- origen de importación.
- ubicación.
- comprobante.
- número de autorización.
- referencia SPEI.
- información fiscal.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Los movimientos representan el impacto financiero.

Las transacciones representan el evento financiero.

---

## DD-002

Todo saldo se calcula exclusivamente a partir de movimientos.

---

## DD-003

Los movimientos son inmutables una vez confirmados.

---

## DD-004

Las correcciones siempre deberán realizarse mediante nuevas transacciones.

---

## DD-005

Los movimientos constituyen la fuente de verdad para el cálculo de saldos.

---

# Impacto en el dominio

Movements representa el nivel más bajo del modelo financiero.

La combinación de:

- Account
- Transaction
- Movement

forma el núcleo del contexto **Money**.

Todos los módulos posteriores del sistema, incluyendo presupuestos, patrimonio, inversiones, indicadores financieros e inteligencia artificial, consumirán información derivada de los movimientos registrados.

La consistencia de este agregado garantiza la integridad financiera de todo el sistema.
