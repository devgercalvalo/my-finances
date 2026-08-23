# Mis Finanzas

# Feature Specification

## Transactions

**Archivo:** `docs/03-features/transactions.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Transactions** permite al usuario registrar todos los eventos financieros que le ocurren: ingresos, gastos, transferencias, compras y pagos de tarjeta de crédito, ajustes y reversas.

Es la funcionalidad más importante del núcleo **Money**. Todo lo que el Dashboard, los presupuestos, las metas y el patrimonio muestran se deriva, directa o indirectamente, de las transacciones registradas aquí.

---

# 2. Propósito funcional

Transactions permitirá al usuario:

- Registrar un ingreso.
- Registrar un gasto.
- Registrar una transferencia entre dos cuentas propias.
- Registrar una compra con tarjeta de crédito.
- Registrar el pago de una tarjeta de crédito.
- Registrar un ajuste (por ejemplo, el saldo inicial de una cuenta).
- Revertir una transacción ya confirmada.
- Consultar su historial financiero completo.
- Filtrar y buscar transacciones.
- Consultar el detalle de una transacción, incluyendo sus movimientos.

---

# 3. Alcance del MVP

La primera versión permitirá registrar manualmente los seis tipos definidos en el dominio:

```text
INCOME
EXPENSE
TRANSFER
CREDIT_CARD_PAYMENT
ADJUSTMENT
REVERSAL
```

Cada transacción tendrá:

- Tipo.
- Descripción.
- Fecha de la operación.
- Categoría (cuando aplique).
- Uno o varios movimientos, según su tipo.
- Estado.

El registro se realizará mediante formularios especializados por intención (registrar ingreso, registrar gasto, transferir, pagar tarjeta), no mediante un formulario técnico genérico donde el usuario capture movimientos manualmente.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Transacciones recurrentes o programadas.
- Adjuntar fotografías de tickets o comprobantes.
- Geolocalización.
- Etiquetas múltiples.
- División de una transacción entre varias categorías.
- Conciliación bancaria.
- Aprobación manual o flujos de revisión colaborativa.
- Importación desde archivos o bancos.
- Transferencias entre monedas distintas.
- Edición de movimientos ya confirmados.

---

# 5. Concepto de transacción

Una transacción representa un evento financiero: **qué ocurrió**.

No representa, por sí misma, el efecto sobre una cuenta — ese efecto lo representa uno o varios **movimientos** (`docs/01-domain/movements.md`), que el usuario no necesita ver como un concepto técnico separado durante el registro.

Desde la perspectiva del usuario, existen cinco acciones, no dos conceptos técnicos:

```text
Registrar ingreso
Registrar gasto
Transferir
Pagar tarjeta
Ajustar saldo
```

Internamente, cada una de estas acciones crea una `Transaction` con uno o varios `Movement`, según el modelo aprobado en ADR-002.

---

# 6. Tipos de transacción y su formulario

## INCOME — Registrar ingreso

Genera un movimiento positivo en una cuenta.

Campos: cuenta, monto, fecha, descripción, categoría (tipo `INCOME`, opcional).

```text
Transaction
type = INCOME
description = Nómina

Movement
account = BBVA
amount = +25,000 MXN
```

## EXPENSE — Registrar gasto

Genera un movimiento negativo en una cuenta (bancaria o tarjeta de crédito).

Campos: cuenta, monto, fecha, descripción, categoría (tipo `EXPENSE`, recomendada).

```text
Transaction
type = EXPENSE
description = Supermercado
category = Alimentación > Supermercado

Movement
account = BBVA
amount = -1,850 MXN
```

Una compra con tarjeta utiliza el mismo formulario; la única diferencia es que la cuenta seleccionada es de tipo `CREDIT_CARD`.

## TRANSFER — Transferir

Genera dos movimientos: uno negativo en la cuenta origen y uno positivo en la cuenta destino.

Campos: cuenta origen, cuenta destino, monto, fecha, descripción (sin categoría).

```text
Transaction
type = TRANSFER
description = Transferencia BBVA a Nu

Movement 1: BBVA -5,000 MXN
Movement 2: Nu   +5,000 MXN
```

Durante el MVP, origen y destino deberán compartir la misma moneda.

## CREDIT_CARD_PAYMENT — Pagar tarjeta

Genera dos movimientos: uno negativo en la cuenta de origen del pago y uno positivo en la cuenta de tipo `CREDIT_CARD`.

Campos: cuenta de pago, tarjeta a pagar, monto, fecha, descripción (sin categoría de gasto).

```text
Transaction
type = CREDIT_CARD_PAYMENT
description = Pago HSBC

Movement 1: BBVA         -3,500 MXN
Movement 2: HSBC Crédito +3,500 MXN
```

## ADJUSTMENT — Ajustar saldo

Genera un movimiento (positivo o negativo) en una sola cuenta, utilizado principalmente para capturar el saldo inicial de una cuenta o corregir una discrepancia excepcional.

```text
Transaction
type = ADJUSTMENT
description = Saldo inicial BBVA

Movement
account = BBVA
amount = +15,000 MXN
```

## REVERSAL — Revertir

No se captura mediante un formulario propio; se genera desde la acción "Revertir" sobre una transacción ya confirmada. Ver sección 12.

---

# 7. Flujo general de registro

```text
Usuario elige una acción
(Ingreso / Gasto / Transferir / Pagar tarjeta / Ajustar)
        │
        ▼
Formulario especializado
        │
        ▼
Validar datos (Zod + reglas del dominio)
        │
        ▼
Resolver usuario autenticado
        │
        ▼
Ejecutar caso de uso correspondiente
(RegisterIncome / RegisterExpense / RegisterTransfer /
 RegisterCreditCardPayment / RegisterAdjustment)
        │
        ▼
Crear Transaction + Movement(s) en una sola
transacción de PostgreSQL (todo o nada)
        │
        ▼
Confirmar Transaction y Movement(s)
        │
        ▼
Mostrar confirmación y actualizar saldos visibles
```

Si ocurre cualquier error durante la persistencia, toda la operación deberá revertirse (rollback). Nunca deberá quedar una transferencia o un pago de tarjeta con un solo movimiento creado.

---

# 8. Información requerida por tipo

| Campo          |  Income  |   Expense   | Transfer  | Credit Card Payment | Adjustment |
| -------------- | :------: | :---------: | :-------: | :-----------------: | :--------: |
| Cuenta         |    ✔     |      ✔      |     —     |          —          |     ✔      |
| Cuenta origen  |    —     |      —      |     ✔     |          ✔          |     —      |
| Cuenta destino |    —     |      —      |     ✔     |     ✔ (tarjeta)     |     —      |
| Monto          |    ✔     |      ✔      |     ✔     |          ✔          |     ✔      |
| Fecha          |    ✔     |      ✔      |     ✔     |          ✔          |     ✔      |
| Descripción    |    ✔     |      ✔      |     ✔     |          ✔          |     ✔      |
| Categoría      | opcional | recomendada | no aplica |      no aplica      |  opcional  |

---

# 9. Información mostrada

Cada transacción en el historial deberá mostrar:

- Descripción.
- Categoría (si tiene).
- Cuenta o cuentas involucradas.
- Fecha de la operación.
- Importe, con signo o color según incremente o disminuya el dinero disponible.
- Estado, cuando no sea `CONFIRMED`.

Ejemplo:

```text
Amazon
Compras · HSBC Crédito · 18 ago 2026
-$850
```

```text
Nómina
Ingresos · BBVA · 15 ago 2026
+$24,000
```

---

# 10. Casos de uso

## Registrar ingreso

Crea una transacción `INCOME` con un movimiento positivo.

## Registrar gasto

Crea una transacción `EXPENSE` con un movimiento negativo, con o sin categoría.

## Registrar transferencia

Crea una transacción `TRANSFER` con dos movimientos que se cancelan entre sí (misma moneda).

## Registrar pago de tarjeta

Crea una transacción `CREDIT_CARD_PAYMENT` con dos movimientos: salida de la cuenta de pago, entrada a la tarjeta.

## Registrar ajuste

Crea una transacción `ADJUSTMENT` con un movimiento en una sola cuenta.

## Revertir transacción

Crea una nueva transacción `REVERSAL` con movimientos opuestos a la transacción original, y marca la original como `REVERSED`.

## Consultar historial

Permite obtener las transacciones del usuario, paginadas y filtrables.

## Consultar detalle

Permite ver toda la información de una transacción, incluyendo sus movimientos y, si aplica, su relación de reversa.

---

# 11. Reglas de negocio

## RN-TXN-001

Toda transacción pertenece exactamente a un usuario, y todos sus movimientos deben pertenecer al mismo usuario.

## RN-TXN-002

Toda transacción debe generar al menos un movimiento antes de poder confirmarse.

## RN-TXN-003

Una transferencia debe generar exactamente dos movimientos: uno negativo (origen) y uno positivo (destino).

## RN-TXN-004

Un pago de tarjeta debe generar exactamente dos movimientos: uno negativo en la cuenta de pago y uno positivo en la cuenta `CREDIT_CARD`.

## RN-TXN-005

Una transferencia y un pago de tarjeta nunca deberán tener categoría de gasto.

## RN-TXN-006

Solo podrán utilizarse cuentas en estado `ACTIVE` para registrar nuevas transacciones.

## RN-TXN-007

La moneda de cada movimiento debe coincidir con la moneda de su cuenta durante el MVP.

## RN-TXN-008

Una transferencia entre cuentas de la misma moneda deberá cumplir `SUM(movimientos) = 0`.

## RN-TXN-009

La cuenta origen y la cuenta destino de una transferencia o un pago de tarjeta deben ser distintas.

## RN-TXN-010

Una transacción confirmada nunca podrá editarse ni eliminarse. Las correcciones se realizan mediante una reversa.

## RN-TXN-011

Una transacción solo podrá revertirse si su estado actual es `CONFIRMED`. No podrá revertirse una transacción ya `REVERSED` o `CANCELLED`.

## RN-TXN-012

Una reversa deberá generar movimientos exactamente opuestos (mismo monto absoluto, signo invertido) a los de la transacción original, en las mismas cuentas.

## RN-TXN-013

La persistencia de una transacción y sus movimientos deberá ser atómica: nunca existirá una transacción confirmada con movimientos incompletos.

## RN-TXN-014

El usuario únicamente podrá consultar y crear transacciones asociadas a su propia identidad.

---

# 12. Reversas

La reversa no es una edición: es una transacción nueva.

```text
Original
type = EXPENSE
status = REVERSED

Movement: BBVA -500

        ↓ genera ↓

Reversa
type = REVERSAL
reversedTransactionId = <id original>

Movement: BBVA +500
```

Reglas de la interfaz:

- La acción "Revertir" solo estará disponible sobre transacciones `CONFIRMED`.
- El usuario deberá confirmar la acción antes de ejecutarla (es una operación financiera real, no una simple edición).
- Tras revertir, tanto la transacción original como la reversa permanecen visibles en el historial, enlazadas entre sí.

---

# 13. Validaciones

## Monto

- Obligatorio.
- Mayor a cero (el signo lo determina el tipo de operación y la dirección del movimiento, no la captura del usuario).
- Debe respetar la precisión monetaria definida en `docs/02-architecture/database.md` (`NUMERIC(19,4)`).

## Fecha de operación

- Obligatoria.
- No podrá ser posterior al día actual en la zona horaria del usuario, salvo que se decida soportar operaciones programadas en una fase posterior (fuera de alcance del MVP).

## Descripción

- Obligatoria.
- Máximo 255 caracteres.

## Cuenta(s)

- Deben existir, pertenecer al usuario autenticado y estar `ACTIVE`.
- En transferencias y pagos de tarjeta, cuenta origen y destino deben ser diferentes.

## Categoría

- Cuando se proporciona, debe pertenecer al usuario, estar `ACTIVE` y compartir el tipo (`INCOME`/`EXPENSE`) con la transacción.
- No deberá aceptarse en `TRANSFER` ni en `CREDIT_CARD_PAYMENT`.

---

# 14. Estados

## Transaction

```text
PENDING
CONFIRMED
REVERSED
CANCELLED
```

## Movement

```text
PENDING
CONFIRMED
REVERSED
```

Durante el MVP, el flujo de captura manual confirma la transacción inmediatamente tras su creación exitosa; el estado `PENDING` queda reservado como paso transitorio dentro de la misma operación atómica, no como una bandeja de operaciones por aprobar.

---

# 15. Ordenamiento

Por defecto, el historial se mostrará ordenado por:

```text
operation_date DESC
created_at DESC
```

---

# 16. Filtros

El MVP permitirá filtrar por:

- Rango de fechas.
- Cuenta.
- Categoría.
- Tipo de transacción.
- Estado.
- Monto mínimo y máximo.

---

# 17. Búsqueda

La búsqueda considerará el texto de la descripción.

---

# 18. Paginación

El historial deberá paginarse. Durante el MVP se utilizará paginación por página; si el volumen de transacciones crece de forma relevante, se podrá migrar a paginación por cursor sin afectar la interfaz (ver `docs/02-architecture/database.md`, sección 49).

---

# 19. Integración con Accounts

Toda transacción afecta a una o más cuentas mediante movimientos. El saldo mostrado en Accounts se recalcula automáticamente al confirmarse una nueva transacción; Transactions nunca escribe directamente un saldo.

---

# 20. Integración con Categories

Las transacciones `INCOME` y `EXPENSE` podrán referenciar una categoría del mismo tipo. Las transferencias y pagos de tarjeta no la utilizan (ver sección 5 de `docs/01-domain/categories.md`).

---

# 21. Integración con Budgets y Goals

- Budgets consulta transacciones `EXPENSE` confirmadas del periodo para calcular consumo (ver `docs/01-domain/budgets.md`).
- Goals vincula aportaciones a transacciones reales confirmadas (ver `docs/01-domain/goals.md`).

Transactions no conoce budgets ni goals; son estos módulos los que consultan Transactions a través de contratos públicos de Money.

---

# 22. Integración con Dashboard

El Dashboard consulta transacciones confirmadas del mes para calcular ingresos, gastos, ahorro y movimientos recientes, siguiendo las reglas de clasificación de flujo definidas en ADR-002 (sección 17): las transferencias y pagos de tarjeta no cuentan como ingreso ni gasto.

---

# 23. Estados vacíos

## Sin transacciones

```text
Aún no has registrado movimientos.

Registra tu primer ingreso o gasto para comenzar a ver tu historial financiero.
```

## Sin resultados para un filtro

```text
No encontramos movimientos con estos filtros.

Intenta ajustar el rango de fechas o los criterios de búsqueda.
```

---

# 24. Criterios de aceptación

## CA-TXN-001

El usuario puede registrar un ingreso y ver reflejado el nuevo saldo en la cuenta correspondiente.

## CA-TXN-002

El usuario puede registrar un gasto asociado a una categoría.

## CA-TXN-003

El usuario puede registrar una transferencia entre dos cuentas propias de la misma moneda, y la suma de sus movimientos es cero.

## CA-TXN-004

El usuario puede registrar el pago de una tarjeta de crédito y el saldo de la tarjeta se reduce en consecuencia.

## CA-TXN-005

Un pago de tarjeta nunca se contabiliza como gasto adicional en los indicadores mensuales.

## CA-TXN-006

El usuario puede revertir una transacción confirmada; la transacción original queda marcada como `REVERSED` y ambas quedan visibles en el historial.

## CA-TXN-007

Una transacción con movimientos incompletos nunca queda confirmada (ante un error, toda la operación se revierte).

## CA-TXN-008

El usuario puede filtrar su historial por cuenta, categoría, tipo, estado y rango de fechas.

## CA-TXN-009

Un usuario no puede consultar ni crear transacciones asociadas a otro usuario.

## CA-TXN-010

No es posible registrar una transacción utilizando una cuenta archivada o inactiva.

---

# 25. Rendimiento

- El historial deberá cargar de forma paginada, sin traer el histórico completo del usuario en una sola consulta.
- El registro de una transacción (con sus movimientos) deberá completarse en una sola transacción de base de datos, para minimizar el tiempo bajo bloqueo.

---

# 26. Riesgos

## Transferencias o pagos parcialmente registrados

**Mitigación:** persistencia atómica dentro de una transacción PostgreSQL; ante cualquier error, rollback completo.

## Confirmaciones o reversas duplicadas

**Mitigación:** validar el estado actual antes de confirmar o revertir; usar actualizaciones condicionales por estado.

## Clasificación incorrecta del flujo mensual

**Mitigación:** el tipo de transacción (no el signo del movimiento) determina si algo es ingreso, gasto, transferencia o pago; esta regla vive en el dominio, no en la interfaz.

## Categorías inválidas para el tipo de transacción

**Mitigación:** validar en el caso de uso que la categoría comparta tipo con la transacción, y que transferencias/pagos de tarjeta no acepten categoría.

---

# 27. Dependencias

Transactions depende de:

- Authentication.
- Accounts.
- Categories.

Transactions es utilizado por:

- Budgets.
- Goals.
- Dashboard.
- Wealth (indirectamente, para reflejar pagos y compras relacionadas con activos/pasivos).

Transactions no depende de Budgets, Goals, Wealth ni Dashboard.

---

# 28. Pruebas

## Unitarias

- Un ingreso genera un movimiento positivo.
- Un gasto genera un movimiento negativo.
- Una transferencia genera dos movimientos que suman cero (misma moneda).
- Un pago de tarjeta genera dos movimientos correctos (salida/entrada).
- Una reversa genera movimientos opuestos a los originales.
- Una transferencia o pago de tarjeta rechaza categoría de gasto.
- Una transacción no confirmada no participa en el cálculo de saldo.

## Integración

- Registrar ingreso, gasto, transferencia, pago de tarjeta y ajuste.
- Revertir una transacción confirmada.
- Intentar revertir una transacción ya revertida (debe rechazarse).
- Intentar usar una cuenta archivada (debe rechazarse).
- Rollback completo ante un error a mitad de una transferencia.

## End-to-End

- Registrar un gasto y verificar el nuevo saldo de la cuenta.
- Registrar una transferencia y verificar ambos saldos.
- Pagar una tarjeta y verificar que la deuda disminuye y que el gasto mensual no aumenta.
- Revertir una transacción y verificar que ambas quedan visibles en el historial.

---

# 29. Decisiones funcionales

## TXN-001

El registro se realiza mediante formularios especializados por intención, no mediante un formulario técnico de movimientos.

## TXN-002

Toda transacción compuesta (transferencia, pago de tarjeta) se persiste de forma atómica.

## TXN-003

Las correcciones a transacciones confirmadas se realizan exclusivamente mediante reversas.

## TXN-004

El tipo de transacción, no el signo de sus movimientos, determina su clasificación en ingreso, gasto, transferencia o pago.

## TXN-005

Las transferencias y pagos de tarjeta nunca utilizan categoría de gasto.

---

# 30. Documentos relacionados

- `docs/01-domain/transactions.md`
- `docs/01-domain/movements.md`
- `docs/01-domain/accounts.md`
- `docs/01-domain/categories.md`
- `docs/02-architecture/decisions/ADR-002-transaction-model.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/02-architecture/database.md`
- `docs/03-features/accounts.md`
- `docs/03-features/categories.md`
- `docs/04-api/transactions.md`
- `docs/05-ui/transactions.md`

---

# 31. Impacto en el producto

Transactions es el motor del contexto Money y, por extensión, de todo Mis Finanzas.

Un diseño correcto de esta funcionalidad garantiza que los saldos, el Dashboard, los presupuestos, las metas y el patrimonio puedan calcularse de forma consistente y confiable a partir de una sola fuente de verdad: las transacciones confirmadas y sus movimientos.
