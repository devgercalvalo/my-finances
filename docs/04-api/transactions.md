# Mis Finanzas

# API Specification

## Transactions

**Archivo:** `docs/04-api/transactions.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el contrato técnico para registrar ingresos, gastos, transferencias, pagos de tarjeta, ajustes y reversas, así como para consultar el historial financiero.

Asume las convenciones generales de `docs/04-api/authentication.md` (sección 3). Sigue la forma orientada a intención sugerida por ADR-002 (sección 27): la API no acepta movimientos arbitrarios enviados por el cliente.

---

# 2. Recursos

```text
GET   /api/v1/transactions
GET   /api/v1/transactions/{transactionId}
POST  /api/v1/transactions/income
POST  /api/v1/transactions/expense
POST  /api/v1/transactions/transfer
POST  /api/v1/transactions/credit-card-payment
POST  /api/v1/transactions/adjustment
POST  /api/v1/transactions/{transactionId}/reversal
```

Todos requieren sesión válida. No existe un endpoint genérico `POST /api/v1/transactions` que reciba movimientos arbitrarios (RN-TXN-002, ADR-002 sección 25).

---

# 3. `GET /api/v1/transactions`

Lista el historial de transacciones del usuario, paginado.

**Query params**

| Parámetro          | Tipo   | Descripción                                                                                 |
| ------------------ | ------ | ------------------------------------------------------------------------------------------- |
| `from`             | date   | Fecha de inicio (inclusive).                                                                |
| `to`               | date   | Fecha de fin (inclusive).                                                                   |
| `accountId`        | string | Filtra por cuenta involucrada.                                                              |
| `categoryId`       | string | Filtra por categoría.                                                                       |
| `type`             | string | `INCOME` \| `EXPENSE` \| `TRANSFER` \| `CREDIT_CARD_PAYMENT` \| `ADJUSTMENT` \| `REVERSAL`. |
| `status`           | string | `PENDING` \| `CONFIRMED` \| `REVERSED` \| `CANCELLED`.                                      |
| `search`           | string | Texto libre sobre la descripción.                                                           |
| `page`, `pageSize` | int    | Paginación estándar (ver convenciones).                                                     |

**Respuesta 200**

```json
{
  "data": [
    {
      "transactionId": "t9a1...",
      "transactionType": "EXPENSE",
      "description": "Supermercado",
      "categoryId": "c1a3...",
      "operationDate": "2026-08-18",
      "status": "CONFIRMED",
      "movements": [{ "accountId": "b1e4...", "amount": "-1850.00", "currency": "MXN" }]
    }
  ],
  "page": 1,
  "pageSize": 25,
  "totalItems": 214
}
```

---

# 4. `GET /api/v1/transactions/{transactionId}`

Devuelve el detalle completo de una transacción, incluyendo todos sus movimientos y, si aplica, la relación de reversa.

**Errores**

| Código | `error.code` | Caso                             |
| ------ | ------------ | -------------------------------- |
| 404    | `NOT_FOUND`  | Transacción inexistente o ajena. |

---

# 5. `POST /api/v1/transactions/income`

**Entrada**

```json
{
  "accountId": "b1e4...",
  "amount": "25000.00",
  "operationDate": "2026-08-15",
  "description": "Nómina",
  "categoryId": "c2a1..."
}
```

**Comportamiento:** crea una `Transaction` `INCOME` con un movimiento positivo en `accountId`.

**Respuesta 201**

```json
{ "transactionId": "t9a1..." }
```

**Errores**

| Código | `error.code`             | Caso                                           |
| ------ | ------------------------ | ---------------------------------------------- |
| 400    | `VALIDATION_ERROR`       | Falta `accountId`, `amount` o `operationDate`. |
| 404    | `ACCOUNT_NOT_FOUND`      | Cuenta inexistente o ajena.                    |
| 422    | `ACCOUNT_NOT_ACTIVE`     | La cuenta no está `ACTIVE` (RN-TXN-006).       |
| 422    | `CATEGORY_TYPE_MISMATCH` | La categoría no es de tipo `INCOME`.           |

---

# 6. `POST /api/v1/transactions/expense`

**Entrada**

```json
{
  "accountId": "hc99...",
  "amount": "850.00",
  "operationDate": "2026-08-18",
  "description": "Amazon",
  "categoryId": "c1a3..."
}
```

Idéntico a `income` en estructura; genera un movimiento negativo. La cuenta puede ser bancaria o de tipo `CREDIT_CARD` (una compra con tarjeta usa este mismo endpoint).

**Errores:** mismos códigos que la sección 5, con `CATEGORY_TYPE_MISMATCH` validando tipo `EXPENSE`.

---

# 7. `POST /api/v1/transactions/transfer`

**Entrada**

```json
{
  "sourceAccountId": "b1e4...",
  "destinationAccountId": "nu77...",
  "amount": "5000.00",
  "operationDate": "2026-08-18",
  "description": "Transferencia a Nu"
}
```

**Comportamiento:** crea una `Transaction` `TRANSFER` con dos movimientos: `-amount` en origen, `+amount` en destino.

**Errores**

| Código | `error.code`         | Caso                                                         |
| ------ | -------------------- | ------------------------------------------------------------ |
| 400    | `VALIDATION_ERROR`   | Faltan cuentas o monto.                                      |
| 404    | `ACCOUNT_NOT_FOUND`  | Alguna cuenta no existe o es ajena.                          |
| 422    | `SAME_ACCOUNT`       | `sourceAccountId` = `destinationAccountId` (RN-TXN-009).     |
| 422    | `CURRENCY_MISMATCH`  | Las cuentas tienen monedas distintas (fuera de alcance MVP). |
| 422    | `ACCOUNT_NOT_ACTIVE` | Alguna cuenta no está `ACTIVE`.                              |

No acepta `categoryId` (RN-TXN-005): si se envía, se ignora o se rechaza con `CATEGORY_NOT_ALLOWED` (a definir en implementación; se recomienda rechazar explícitamente).

---

# 8. `POST /api/v1/transactions/credit-card-payment`

**Entrada**

```json
{
  "sourceAccountId": "b1e4...",
  "creditCardAccountId": "hc99...",
  "amount": "3500.00",
  "operationDate": "2026-08-18",
  "description": "Pago HSBC"
}
```

**Comportamiento:** crea una `Transaction` `CREDIT_CARD_PAYMENT` con dos movimientos: `-amount` en `sourceAccountId`, `+amount` en `creditCardAccountId`.

**Errores**

| Código | `error.code`        | Caso                                                         |
| ------ | ------------------- | ------------------------------------------------------------ |
| 422    | `NOT_A_CREDIT_CARD` | `creditCardAccountId` no es de tipo `CREDIT_CARD` (ADR-001). |
| 422    | `SAME_ACCOUNT`      | Cuenta de pago igual a la tarjeta.                           |

No acepta `categoryId` (RN-TXN-005).

---

# 9. `POST /api/v1/transactions/adjustment`

**Entrada**

```json
{
  "accountId": "b1e4...",
  "amount": "15000.00",
  "operationDate": "2026-01-01",
  "description": "Saldo inicial BBVA"
}
```

`amount` puede ser positivo o negativo. Genera un único movimiento en `accountId`.

---

# 10. `POST /api/v1/transactions/{transactionId}/reversal`

Revierte una transacción confirmada (RN-TXN-011, RN-TXN-012).

**Entrada**

```json
{ "reason": "Registrado por error" }
```

`reason` es opcional, se almacena en las notas de la transacción de reversa.

**Comportamiento:** crea una nueva `Transaction` `REVERSAL` con movimientos opuestos a los de la original, y cambia el estado de la transacción original a `REVERSED`.

**Respuesta 201**

```json
{ "reversalTransactionId": "t9b2...", "originalTransactionId": "t9a1..." }
```

**Errores**

| Código | `error.code`       | Caso                                          |
| ------ | ------------------ | --------------------------------------------- |
| 404    | `NOT_FOUND`        | Transacción inexistente o ajena.              |
| 409    | `NOT_CONFIRMED`    | La transacción no está en estado `CONFIRMED`. |
| 409    | `ALREADY_REVERSED` | La transacción ya fue revertida (RN-TXN-011). |

---

# 11. Atomicidad

Toda transacción compuesta (`transfer`, `credit-card-payment`) se persiste dentro de una única transacción de PostgreSQL (RN-TXN-013). Si cualquier movimiento falla, la operación completa se revierte y el endpoint responde `500 UNEXPECTED_ERROR` o el error de validación correspondiente, sin dejar ningún movimiento creado.

---

# 12. Server Actions equivalentes

| Server Action                     | Endpoint equivalente                                 |
| --------------------------------- | ---------------------------------------------------- |
| `registerIncomeAction`            | `POST /api/v1/transactions/income`                   |
| `registerExpenseAction`           | `POST /api/v1/transactions/expense`                  |
| `registerTransferAction`          | `POST /api/v1/transactions/transfer`                 |
| `registerCreditCardPaymentAction` | `POST /api/v1/transactions/credit-card-payment`      |
| `registerAdjustmentAction`        | `POST /api/v1/transactions/adjustment`               |
| `reverseTransactionAction`        | `POST /api/v1/transactions/{transactionId}/reversal` |
| `listTransactionsQuery`           | `GET /api/v1/transactions`                           |

Todas las vías comparten los mismos casos de uso definidos en ADR-002 (sección 26): `RegisterIncome`, `RegisterExpense`, `RegisterTransfer`, `RegisterCreditCardPayment`, `ReverseTransaction`.

---

# 13. Reglas de negocio aplicadas

Aplica RN-TXN-001 a RN-TXN-014 de `docs/03-features/transactions.md` y las reglas derivadas de ADR-002 (sección 12). En particular:

- Transferencias y pagos de tarjeta nunca aceptan categoría (RN-TXN-005).
- Toda operación compuesta es atómica (RN-TXN-013).
- Una reversa solo procede sobre transacciones `CONFIRMED` (RN-TXN-011).

---

# 14. Documentos relacionados

- `docs/03-features/transactions.md`
- `docs/01-domain/transactions.md`
- `docs/01-domain/movements.md`
- `docs/02-architecture/decisions/ADR-002-transaction-model.md`
- `docs/04-api/accounts.md`
- `docs/04-api/categories.md`
- `docs/05-ui/transactions.md`

---

# 15. Impacto en el producto

Este contrato es el más crítico de la API: garantiza que, sin importar el cliente que lo consuma (web actual o uno futuro), el motor financiero de Mis Finanzas nunca reciba movimientos sueltos ni operaciones compuestas parcialmente registradas.
