# ADR-002

# Transaction and Movement Model

**Archivo:** `docs/02-architecture/decisions/ADR-002-transaction-model.md`  
**Estado:** Aprobado  
**Fecha:** 10 de julio de 2026  
**Autor:** Mis Finanzas

---

# 1. Contexto

Mis Finanzas necesita representar operaciones financieras de distinta naturaleza, entre ellas:

- Ingresos.
- Gastos.
- Transferencias.
- Compras con tarjeta de crédito.
- Pagos de tarjeta.
- Ajustes.
- Reversas.
- Operaciones futuras relacionadas con inversiones, activos y pasivos.

Una operación financiera puede afectar una sola cuenta o varias cuentas.

Ejemplos:

```text
Nómina
└── BBVA +25,000 MXN
```

```text
Compra en supermercado
└── BBVA -1,850 MXN
```

```text
Transferencia BBVA → Nu
├── BBVA -5,000 MXN
└── Nu   +5,000 MXN
```

```text
Pago de tarjeta
├── BBVA         -3,500 MXN
└── HSBC Crédito +3,500 MXN
```

El modelo debe diferenciar claramente:

- El evento financiero que ocurrió.
- Los efectos concretos que produjo sobre las cuentas.

---

# 2. Problema

Modelar cada tipo de operación como una entidad independiente produciría estructuras y reglas paralelas.

Ejemplo:

```text
Income
Expense
Transfer
CreditCardPayment
Adjustment
Reversal
```

Este enfoque generaría:

- Duplicación de atributos.
- Distintas estrategias de auditoría.
- Consultas fragmentadas.
- Lógica repetida para fechas, estados y propietarios.
- Dificultad para consultar un historial financiero unificado.
- Mayor complejidad al incorporar nuevos tipos de operación.
- Riesgo de inconsistencias en el cálculo de saldos.

También se evaluó representar cada afectación de cuenta como una transacción independiente. Sin embargo, esto impediría expresar correctamente que varios cambios pertenecen al mismo evento económico.

Una transferencia no son dos operaciones aisladas. Es una sola operación con dos efectos financieros relacionados.

---

# 3. Fuerzas de decisión

El modelo seleccionado debe:

- Mantener un historial financiero unificado.
- Permitir operaciones con una o varias cuentas.
- Garantizar atomicidad.
- Evitar saldos almacenados manualmente.
- Facilitar reversas.
- Conservar trazabilidad.
- Permitir nuevos tipos de operación.
- Evitar duplicación de lógica.
- Separar la intención financiera del efecto contable.
- Ser comprensible para el usuario y para el código.
- Funcionar correctamente en PostgreSQL.
- Adaptarse al monolito modular definido para el proyecto.

---

# 4. Alternativas evaluadas

## 4.1 Entidad independiente por tipo de operación

Crear modelos separados:

```text
Income
Expense
Transfer
CreditCardPayment
Adjustment
```

### Ventajas

- Cada tipo puede expresar sus campos de manera explícita.
- Las operaciones simples resultan fáciles de comprender inicialmente.

### Desventajas

- Duplica atributos y comportamiento.
- Fragmenta el historial.
- Obliga a combinar varias tablas para generar reportes.
- Aumenta el costo de agregar un nuevo tipo.
- Duplica reglas de estado, auditoría y reversa.
- Complica las transferencias y pagos de tarjeta.
- No establece una única fuente de verdad para los efectos sobre las cuentas.

---

## 4.2 Un único registro por operación con cuenta origen y destino

Crear una estructura similar a:

```text
transaction
├── source_account_id
├── destination_account_id
└── amount
```

### Ventajas

- Modelo sencillo para transferencias.
- Pocas tablas.

### Desventajas

- No todas las operaciones tienen origen y destino.
- Limita la cantidad de cuentas afectadas.
- Obliga a utilizar campos nulos.
- Dificulta ajustes, divisiones y operaciones complejas.
- Mezcla el evento con sus efectos.
- Complica futuras operaciones en diferentes monedas.
- No ofrece una estructura flexible para inversiones o comisiones.

---

## 4.3 Cada movimiento como transacción independiente

Registrar únicamente afectaciones sobre cuentas:

```text
BBVA -5,000
Nu   +5,000
```

### Ventajas

- El saldo se calcula fácilmente.
- Cada registro tiene un efecto directo.

### Desventajas

- Se pierde la relación semántica entre movimientos.
- Una transferencia parecería compuesta por dos operaciones independientes.
- La descripción, categoría y auditoría se duplicarían.
- Revertir una operación completa sería más difícil.
- El usuario no tendría una unidad clara para consultar o editar antes de confirmar.
- Se dificultaría garantizar atomicidad.

---

## 4.4 Transacción como evento y movimientos como efectos

Crear dos conceptos relacionados:

```text
Transaction
└── Movement[]
```

La transacción describe qué ocurrió.

Cada movimiento describe cómo una cuenta fue afectada.

### Ventajas

- Representa correctamente operaciones simples y compuestas.
- Mantiene un historial unificado.
- Permite uno o varios movimientos.
- Facilita transferencias y pagos de tarjeta.
- Centraliza estados, fechas, descripción y auditoría.
- Permite calcular saldos exclusivamente desde movimientos.
- Facilita reversas completas.
- Permite agregar nuevos tipos de transacción.
- Separa intención y efecto financiero.
- Favorece la atomicidad.

### Desventajas

- Introduce una tabla adicional.
- Requiere validar consistencia entre transacción y movimientos.
- Exige persistir el agregado dentro de una transacción de base de datos.
- Requiere distinguir cuidadosamente los estados de ambos conceptos.

---

# 5. Decisión

Se utilizará un modelo compuesto por:

```text
Transaction
Movement
Account
```

Una **Transaction** representa un evento financiero.

Un **Movement** representa el efecto firmado de esa transacción sobre una cuenta.

Una transacción deberá contener uno o varios movimientos.

Los movimientos nunca existirán de forma independiente.

---

# 6. Modelo conceptual

```text
Transaction
├── transactionId
├── userId
├── transactionType
├── categoryId
├── description
├── operationDate
├── status
└── movements[]
    ├── Movement
    │   ├── accountId
    │   ├── amount
    │   └── currency
    └── Movement
        ├── accountId
        ├── amount
        └── currency
```

---

# 7. Responsabilidad de Transaction

Transaction será responsable de:

- Representar qué ocurrió.
- Identificar el tipo de operación.
- Mantener descripción y fecha.
- Asociar una categoría cuando corresponda.
- Agrupar los movimientos.
- Mantener el estado de la operación.
- Validar invariantes del agregado.
- Preservar trazabilidad.
- Relacionarse con la transacción original en una reversa.

Transaction no modificará directamente un saldo almacenado.

---

# 8. Responsabilidad de Movement

Movement será responsable de:

- Identificar la cuenta afectada.
- Representar el importe firmado.
- Mantener la moneda de la afectación.
- Conservar la referencia a la transacción.
- Servir como fuente de verdad para calcular el saldo.

Movement no tendrá significado independiente fuera de su transacción.

---

# 9. Convención de importes

Los movimientos utilizarán montos firmados.

```text
amount > 0  → incrementa el saldo
amount < 0  → disminuye el saldo
```

Ejemplos:

```text
Ingreso:                +25,000
Gasto con débito:        -1,850
Compra con crédito:        -850
Pago recibido en tarjeta:  +850
```

No se almacenará adicionalmente un campo obligatorio `DEBIT` o `CREDIT`, porque sería redundante con el signo.

La presentación podrá derivar una dirección legible cuando sea necesaria.

---

# 10. Tipos iniciales de transacción

El MVP utilizará:

```text
INCOME
EXPENSE
TRANSFER
CREDIT_CARD_PAYMENT
ADJUSTMENT
REVERSAL
```

Estos tipos expresan la naturaleza del evento, no sustituyen a los movimientos.

No existirá un tipo separado `CREDIT_CARD_PURCHASE`.

Una compra con tarjeta seguirá siendo:

```text
transaction_type = EXPENSE
```

La cuenta afectada será de tipo:

```text
CREDIT_CARD
```

---

# 11. Ejemplos resultantes

## 11.1 Ingreso

```text
Transaction
type = INCOME
description = Nómina
category = Ingresos > Nómina

Movement
account = BBVA
amount = +25,000 MXN
```

## 11.2 Gasto con cuenta bancaria

```text
Transaction
type = EXPENSE
description = Supermercado
category = Gastos > Alimentación > Supermercado

Movement
account = BBVA
amount = -1,850 MXN
```

## 11.3 Compra con tarjeta

```text
Transaction
type = EXPENSE
description = Amazon
category = Gastos > Compras

Movement
account = HSBC Crédito
amount = -1,450 MXN
```

## 11.4 Transferencia

```text
Transaction
type = TRANSFER
description = Transferencia BBVA a Nu

Movement 1
account = BBVA
amount = -5,000 MXN

Movement 2
account = Nu
amount = +5,000 MXN
```

## 11.5 Pago de tarjeta

```text
Transaction
type = CREDIT_CARD_PAYMENT
description = Pago HSBC

Movement 1
account = BBVA
amount = -3,500 MXN

Movement 2
account = HSBC Crédito
amount = +3,500 MXN
```

## 11.6 Reversa

Operación original:

```text
Transaction
type = EXPENSE
status = REVERSED

Movement
account = BBVA
amount = -500 MXN
```

Operación de reversa:

```text
Transaction
type = REVERSAL
reversedTransactionId = originalTransactionId

Movement
account = BBVA
amount = +500 MXN
```

---

# 12. Reglas derivadas

1. Toda transacción deberá tener al menos un movimiento antes de confirmarse.
2. Todo movimiento deberá pertenecer exactamente a una transacción.
3. Todo movimiento deberá afectar exactamente una cuenta.
4. Los movimientos no podrán crearse directamente desde la interfaz ni desde otro contexto.
5. El saldo de una cuenta se calculará únicamente a partir de movimientos confirmados.
6. Una transferencia del MVP deberá generar exactamente dos movimientos.
7. Para transferencias entre cuentas de la misma moneda, la suma de movimientos deberá ser cero.
8. Un pago de tarjeta deberá generar un movimiento negativo en la cuenta de pago y uno positivo en la tarjeta.
9. Los movimientos confirmados serán inmutables.
10. Una reversa generará movimientos opuestos a los de la transacción original.
11. La transacción y todos sus movimientos deberán pertenecer al mismo usuario.
12. La moneda de cada movimiento deberá coincidir con la moneda de su cuenta durante el MVP.
13. Una transacción deberá persistirse de forma atómica junto con todos sus movimientos.

---

# 13. Estados

Transaction podrá encontrarse inicialmente en:

```text
PENDING
CONFIRMED
REVERSED
CANCELLED
```

Movement podrá encontrarse en:

```text
PENDING
CONFIRMED
REVERSED
```

La implementación deberá evitar combinaciones incoherentes.

---

# 14. Atomicidad

La persistencia de una operación deberá realizarse dentro de una transacción PostgreSQL.

```text
BEGIN

Crear Transaction
Crear Movement 1
Crear Movement 2
Confirmar Movement 1
Confirmar Movement 2
Confirmar Transaction

COMMIT
```

Ante cualquier error:

```text
ROLLBACK
```

No deberá existir una transacción confirmada con movimientos incompletos.

---

# 15. Categorización

La categoría se asociará a Transaction, no a Movement.

Esto permite que todos los efectos de un evento compartan el mismo propósito financiero.

Para el MVP una transacción tendrá como máximo una categoría.

Las transferencias y pagos de tarjeta no tendrán categoría de gasto.

La posible división de una transacción entre varias categorías queda fuera de esta decisión y requerirá un diseño posterior.

---

# 16. Auditoría

Transaction será la unidad principal de auditoría financiera.

En ella se conservarán:

- Tipo.
- Descripción.
- Fecha de operación.
- Fecha de registro.
- Estado.
- Categoría.
- Relación de reversa.
- Usuario propietario.

Movement conservará la afectación exacta por cuenta.

La combinación de ambos permitirá reconstruir completamente la operación.

---

# 17. Cálculo de flujo de efectivo

Los movimientos permiten calcular saldos, pero el tipo de transacción permite interpretar el flujo.

- `INCOME` participa como ingreso.
- `EXPENSE` participa como gasto.
- `TRANSFER` no modifica ingreso ni gasto consolidado.
- `CREDIT_CARD_PAYMENT` no representa gasto adicional.
- `REVERSAL` neutraliza el efecto de una operación original.

El análisis financiero no deberá clasificar una operación únicamente por el signo de sus movimientos.

---

# 18. Relación con presupuestos

Los presupuestos consumirán transacciones:

```text
transaction_type = EXPENSE
status = CONFIRMED
```

y utilizarán la categoría de la transacción.

No deberán considerar:

- Transferencias.
- Pagos de tarjeta.
- Movimientos aislados.
- Transacciones pendientes.
- Gastos revertidos como consumo vigente.

---

# 19. Relación con metas

Las aportaciones a metas deberán referenciar una transacción real.

La meta no creará movimientos directamente.

Planning utilizará contratos públicos de Money para vincular una operación con una aportación.

---

# 20. Relación con Wealth

Money será propietario de Transaction y Movement.

Wealth podrá consumir eventos o consultas públicas para reflejar:

- Compras de activos.
- Ventas.
- Pagos de pasivos.
- Operaciones de inversión.

Wealth no deberá modificar movimientos ni crear registros directamente en las tablas de Money.

---

# 21. Modelo de persistencia

La decisión se traduce inicialmente en dos tablas:

```text
financial_transactions
financial_movements
```

Relación:

```text
financial_transactions 1 ─── N financial_movements
```

Las cuentas se relacionarán con los movimientos:

```text
financial_accounts 1 ─── N financial_movements
```

---

# 22. Consecuencias positivas

- Historial financiero unificado.
- Separación clara entre evento y efecto.
- Cálculo consistente de saldos.
- Transferencias modeladas correctamente.
- Pagos de tarjeta sin duplicar gastos.
- Reversas trazables.
- Menos entidades especializadas.
- Facilidad para agregar nuevos tipos.
- Consultas analíticas más consistentes.
- Mejor auditabilidad.
- Compatibilidad con operaciones futuras más complejas.
- Atomicidad explícita.
- Reglas financieras concentradas en Money.

---

# 23. Consecuencias negativas

- Se requieren al menos dos tablas.
- La persistencia del agregado es más compleja.
- Es necesario validar coherencia entre estados.
- Las consultas de detalle deberán unir transacciones y movimientos.
- El dominio deberá impedir movimientos huérfanos.
- Las operaciones deben coordinarse mediante transacciones de base de datos.
- Las transferencias entre distintas monedas necesitarán reglas adicionales.

Estas consecuencias se consideran aceptables frente a los beneficios de consistencia y extensibilidad.

---

# 24. Riesgos y mitigaciones

## Movimientos creados fuera del agregado

**Mitigación:**

- Repositorios controlados.
- Casos de uso de Money.
- No exponer tablas ni repositorios internos.
- Restricciones de base de datos.
- Pruebas de integración.

## Estados inconsistentes

**Mitigación:**

- Persistencia atómica.
- Métodos explícitos de confirmación y reversa.
- Actualizaciones condicionales.
- Pruebas.
- Posibles restricciones o triggers futuros.

## Clasificación errónea del flujo

**Mitigación:**

- El tipo de transacción será la fuente semántica.
- Insights y Planning deberán consumir contratos públicos.
- Documentación del lenguaje ubicuo.

## Complejidad futura de múltiples monedas

**Mitigación:**

- Limitar el MVP a transferencias en la misma moneda.
- Diseñar posteriormente tipo de cambio, comisión y movimientos de conversión mediante otro ADR.

---

# 25. Alternativas rechazadas

Se rechaza crear tablas independientes para:

```text
incomes
expenses
transfers
credit_card_payments
```

Se rechaza almacenar únicamente:

```text
source_account_id
destination_account_id
amount
```

Se rechaza utilizar movimientos sin una transacción propietaria.

Se rechaza actualizar saldos directamente como consecuencia de una transacción.

---

# 26. Impacto en el código

El módulo Money deberá contener al menos:

```text
money/
├── accounts/
├── transactions/
├── movements/
└── categories/
```

Transaction deberá actuar como agregado o como raíz de coordinación para la creación y validación de movimientos.

La capa de aplicación deberá ofrecer casos de uso explícitos:

```text
RegisterIncome
RegisterExpense
RegisterTransfer
RegisterCreditCardPayment
ReverseTransaction
```

---

# 27. Impacto en la API

La API podrá exponer operaciones orientadas a la intención del usuario.

```text
POST /transactions/income
POST /transactions/expense
POST /transactions/transfer
POST /transactions/credit-card-payment
POST /transactions/{id}/reversal
```

La API no deberá permitir que el cliente envíe movimientos arbitrarios sin validación del caso de uso.

---

# 28. Impacto en la interfaz

La interfaz podrá presentar formularios especializados:

- Registrar ingreso.
- Registrar gasto.
- Transferir.
- Pagar tarjeta.

Aunque utilicen formularios distintos, todos producirán el mismo agregado Transaction con sus movimientos correspondientes.

El usuario no necesitará conocer directamente el concepto técnico de Movement.

---

# 29. Impacto en pruebas

Deberán existir pruebas para validar:

- Una transacción no se confirma sin movimientos.
- Un ingreso genera un movimiento positivo.
- Un gasto genera un movimiento negativo.
- Una transferencia genera dos movimientos.
- Una transferencia conserva valor en la misma moneda.
- Un pago de tarjeta no se clasifica como gasto.
- Una compra con tarjeta aumenta deuda.
- Los movimientos confirmados son inmutables.
- Una reversa genera movimientos opuestos.
- Una operación incompleta realiza rollback.
- No se mezclan usuarios.
- No se utilizan cuentas inactivas.
- El saldo puede reconstruirse desde movimientos.

---

# 30. Decisiones relacionadas

Este ADR se relaciona con:

- `ADR-001-credit-card-as-account.md`
- Futuro ADR sobre precisión monetaria.
- Futuro ADR sobre multi-moneda.
- Futuro ADR sobre inmutabilidad de registros financieros.
- Futuro ADR sobre cálculo y snapshots de saldos.

---

# 31. Documentos afectados

Esta decisión deberá mantenerse consistente con:

- `docs/00-product/glossary.md`
- `docs/01-domain/bounded-contexts.md`
- `docs/01-domain/accounts.md`
- `docs/01-domain/transactions.md`
- `docs/01-domain/movements.md`
- `docs/01-domain/categories.md`
- `docs/01-domain/budgets.md`
- `docs/01-domain/goals.md`
- `docs/02-architecture/folder-structure.md`
- `docs/02-architecture/database.md`

---

# 32. Criterio de revisión futura

Esta decisión deberá revisarse únicamente si aparece una necesidad que el modelo no pueda representar razonablemente, por ejemplo:

- Operaciones con múltiples monedas.
- Transacciones divididas entre varias categorías.
- Operaciones bursátiles complejas.
- Comisiones e impuestos separados.
- Finanzas compartidas con distribución de propiedad.
- Contabilidad formal de doble partida.
- Integraciones bancarias con estados intermedios complejos.

La aparición de estos escenarios no implica automáticamente reemplazar el modelo. Primero deberá evaluarse si pueden incorporarse mediante nuevos tipos, metadatos, políticas o movimientos adicionales.

---

# 33. Decisión final

Se aprueba separar el modelo financiero en:

```text
Transaction
Movement
Account
```

Transaction representa el evento financiero.

Movement representa cada afectación concreta sobre una cuenta.

Account representa el contenedor financiero cuyo saldo se deriva de los movimientos confirmados.

Los movimientos no existirán fuera de una transacción, los saldos no se actualizarán directamente y toda operación compuesta deberá persistirse de manera atómica.

Esta decisión establece la base del motor financiero de Mis Finanzas y será la fuente estructural para ingresos, gastos, transferencias, tarjetas, reversas, presupuestos, análisis y futuras capacidades patrimoniales.
