# Mis Finanzas

# Domain Document

## Transactions

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Transactions** representa todos los eventos financieros que ocurren dentro del sistema.

Una transacción describe **qué sucedió**, mientras que los movimientos representan **cómo ese evento afectó las cuentas involucradas**.

Toda operación financiera registrada en Mis Finanzas deberá representarse mediante una transacción.

---

# Definición

Una **Transacción** es un evento financiero que representa una operación económica realizada por el usuario.

Ejemplos:

- Recibir un salario.
- Comprar en un supermercado.
- Transferir dinero entre cuentas.
- Comprar con tarjeta de crédito.
- Pagar una tarjeta.
- Registrar un ajuste financiero.
- Registrar una devolución.

Una transacción puede generar uno o varios movimientos.

La transacción nunca modifica directamente el saldo de una cuenta.

Su responsabilidad consiste en describir el evento financiero y garantizar la consistencia de los movimientos asociados.

---

# Responsabilidades

Una transacción es responsable de:

- Representar un evento financiero.
- Mantener su información descriptiva.
- Agrupar uno o varios movimientos.
- Validar la consistencia de la operación.
- Mantener su estado.
- Preservar la trazabilidad.
- Servir como origen de auditoría.

---

# No es responsabilidad de una transacción

Una transacción NO debe:

- Calcular saldos.
- Administrar presupuestos.
- Calcular patrimonio.
- Clasificar indicadores financieros.
- Generar recomendaciones.
- Mantener información de cuentas.

---

# Tipos de transacción

## INCOME

Representa un incremento de dinero disponible.

Ejemplos:

- Nómina.
- Honorarios.
- Dividendos.
- Intereses.
- Reembolsos.

---

## EXPENSE

Representa un gasto realizado por el usuario.

Ejemplos:

- Supermercado.
- Gasolina.
- Restaurantes.
- Servicios.
- Entretenimiento.

---

## TRANSFER

Representa un movimiento de dinero entre dos cuentas pertenecientes al usuario.

Una transferencia nunca deberá contabilizarse como ingreso o gasto.

Siempre generará al menos dos movimientos.

---

## CREDIT_CARD_PAYMENT

Representa el pago parcial o total de una tarjeta de crédito.

No constituye un gasto adicional.

Su objetivo es disminuir la deuda registrada en una cuenta tipo CREDIT_CARD.

---

## ADJUSTMENT

Representa una corrección financiera excepcional.

Ejemplos:

- Corrección de saldo inicial.
- Regularización.
- Ajuste administrativo.

Debe utilizarse únicamente cuando no exista otro tipo de transacción aplicable.

---

## REVERSAL

Representa la reversa de una transacción previamente registrada.

Su objetivo es preservar el historial sin eliminar información.

---

# Atributos conceptuales

Toda transacción posee al menos la siguiente información:

- Identificador
- Tipo
- Descripción
- Fecha de la operación
- Fecha de registro
- Estado
- Usuario propietario
- Observaciones (opcional)

---

# Estado

Una transacción podrá encontrarse en alguno de los siguientes estados.

## PENDING

La transacción fue registrada pero aún no ha sido confirmada.

---

## CONFIRMED

La operación forma parte oficial del historial financiero.

Sus movimientos afectan los saldos de las cuentas.

---

## REVERSED

La operación fue revertida mediante una transacción de reversa.

El historial permanece disponible para consulta.

---

# Reglas de negocio

## RN-001

Toda transacción debe pertenecer a un usuario.

---

## RN-002

Toda transacción debe generar al menos un movimiento.

---

## RN-003

Una transferencia deberá generar exactamente dos movimientos en el MVP.

---

## RN-004

Una transferencia nunca representa un ingreso ni un gasto.

---

## RN-005

El pago de una tarjeta de crédito no deberá registrarse como gasto.

---

## RN-006

Toda transacción confirmada deberá conservarse permanentemente.

---

## RN-007

Las modificaciones deberán realizarse mediante ajustes o reversas cuando comprometan la integridad del historial.

---

## RN-008

Una transacción deberá mantener consistencia entre sus movimientos.

La suma algebraica de los movimientos deberá representar correctamente el evento financiero.

---

## RN-009

Una transacción no podrá existir sin movimientos asociados.

---

## RN-010

Toda transacción deberá poder reconstruirse completamente a partir de su información almacenada.

---

# Relación con movimientos

Una transacción agrupa uno o varios movimientos.

Ejemplo:

Compra en supermercado

↓

Transaction

↓

Movement

Cuenta BBVA

-$1,250

---

Transferencia

↓

Transaction

↓

Movement

BBVA

-$5,000

↓

Movement

Nu

+$5,000

---

Pago de tarjeta

↓

Transaction

↓

Movement

BBVA

-$3,500

↓

Movement

HSBC Crédito

+$3,500

---

# Eventos del dominio

TransactionCreated

TransactionConfirmed

TransactionUpdated

TransactionReversed

TransactionCancelled

---

# Relaciones

Una transacción:

- pertenece a un usuario.
- contiene uno o varios movimientos.
- puede pertenecer a una categoría.
- puede estar relacionada con otra transacción mediante una reversa.

---

# Casos de uso

Registrar ingreso.

Registrar gasto.

Registrar transferencia.

Registrar compra con tarjeta.

Registrar pago de tarjeta.

Registrar ajuste.

Revertir una transacción.

Consultar historial.

Consultar detalle.

---

# Casos futuros

En futuras versiones una transacción podrá soportar:

- archivos adjuntos.
- fotografías de tickets.
- geolocalización.
- etiquetas.
- operaciones recurrentes.
- comprobantes fiscales.
- conciliación bancaria.
- aprobación manual.
- origen de importación.
- sincronización bancaria.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Una transacción representa un evento financiero.

No representa un movimiento.

---

## DD-002

Los movimientos son consecuencia de una transacción.

Nunca existirán movimientos independientes.

---

## DD-003

Las transacciones son la unidad principal de auditoría.

---

## DD-004

Los saldos nunca serán modificados directamente por una transacción.

Siempre serán calculados mediante los movimientos asociados.

---

## DD-005

Toda transacción deberá ser completamente trazable.

---

# Impacto en el dominio

Transactions constituye el agregado principal del contexto **Money**.

Todo el motor financiero gira alrededor de este agregado.

Las cuentas, movimientos, categorías, patrimonio, presupuestos, indicadores financieros e inteligencia artificial consumen información originada por las transacciones.

El correcto diseño de este agregado garantiza la consistencia, trazabilidad y escalabilidad del sistema financiero.
