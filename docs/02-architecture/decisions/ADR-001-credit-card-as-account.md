# ADR-001

# Credit Card as an Account

**Archivo:** `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`

**Estado:** Aprobado

**Fecha:** 10 de julio de 2026

**Autor:** Mis Finanzas

---

# Contexto

Uno de los primeros retos del dominio financiero consiste en decidir cómo representar una tarjeta de crédito.

Existen varias alternativas comunes:

1. Modelarla como un pasivo.
2. Modelarla como una cuenta bancaria especial.
3. Modelarla como un producto financiero independiente.
4. Mantener un modelo exclusivo para tarjetas.

Esta decisión afecta directamente:

- El modelo de datos.
- Las transacciones.
- Los movimientos.
- El cálculo de saldos.
- Las transferencias.
- Los pagos de tarjeta.
- El cálculo del patrimonio.
- La experiencia del usuario.

---

# Problema

El sistema necesita representar correctamente situaciones como:

- Comprar con tarjeta.
- Consultar el saldo pendiente.
- Registrar pagos.
- Mostrar la deuda.
- Calcular el flujo de efectivo.
- Evitar duplicar información.

El modelo elegido debe mantenerse simple y consistente.

---

# Alternativas evaluadas

## Opción 1

### Tarjeta como pasivo

```text
Liability
```

### Ventajas

- Refleja que existe una deuda.

### Desventajas

- No representa correctamente el historial de compras.
- Requiere un modelo adicional para registrar movimientos.
- Duplica lógica con las cuentas financieras.
- Complica los pagos.
- Hace más difícil reutilizar la infraestructura de transacciones.

---

## Opción 2

### Tarjeta como cuenta financiera especializada

```text
Financial Account
```

Tipo:

```text
CREDIT_CARD
```

### Ventajas

- Reutiliza el mismo modelo de cuentas.
- Reutiliza movimientos.
- Reutiliza transacciones.
- Reutiliza transferencias.
- Simplifica pagos.
- Simplifica reportes.
- Reduce tablas.
- Facilita el cálculo del saldo.

### Desventajas

- El saldo negativo debe interpretarse como deuda.
- Requiere reglas específicas para patrimonio.

---

## Opción 3

### Modelo independiente

Crear tablas específicas:

```text
credit_cards
credit_card_transactions
credit_card_balances
```

### Ventajas

- Modelo muy explícito.

### Desventajas

- Duplica prácticamente todo Money.
- Incrementa la complejidad.
- Aumenta mantenimiento.
- Introduce lógica paralela.
- Hace más costoso agregar funcionalidades.

---

# Decisión

La tarjeta de crédito será modelada como una **cuenta financiera especializada**.

```text
FinancialAccount
```

con:

```text
account_type = CREDIT_CARD
```

No existirá una tabla independiente para tarjetas.

---

# Modelo resultante

```text
Financial Account
│
├── BANK_ACCOUNT
├── CASH
├── SAVINGS_ACCOUNT
├── DIGITAL_WALLET
├── INVESTMENT_ACCOUNT
├── LOAN_ACCOUNT
└── CREDIT_CARD
```

Todas compartirán:

- Identificador.
- Moneda.
- Estado.
- Movimientos.
- Historial.
- Reglas generales de cuentas.

---

# Funcionamiento

## Compra

Comprar con tarjeta generará:

```text
Transaction
type = EXPENSE
```

y un movimiento:

```text
Cuenta tarjeta

amount = negativo
```

Ejemplo:

```text
HSBC Crédito

-850 MXN
```

El saldo será más negativo.

---

## Pago

Pagar la tarjeta generará una transacción de tipo:

```text
CREDIT_CARD_PAYMENT
```

con dos movimientos.

```text
Cuenta BBVA

-850
```

```text
HSBC Crédito

+850
```

No se generará un gasto adicional.

El gasto ocurrió cuando se realizó la compra.

---

# Cálculo del saldo

El saldo se calcula igual que cualquier otra cuenta.

```text
Saldo =
SUM(movements)
```

Ejemplo:

```text
Compra

-1000

Compra

-500

Pago

+800

Saldo

-700
```

El signo negativo representa deuda pendiente.

---

# Cálculo del patrimonio

La deuda de tarjetas se obtiene a partir del saldo.

```text
Si saldo < 0

Pasivo = valor absoluto(saldo)
```

Ejemplo:

```text
Saldo tarjeta

-12,500
```

Patrimonio:

```text
Pasivo = 12,500
```

Si el saldo es positivo:

```text
250
```

no se considera deuda.

---

# Relación con el contexto Wealth

Las tarjetas de crédito **no** existirán en:

```text
Liabilities
```

La información ya está disponible en Money.

Duplicarla produciría inconsistencias.

Wealth únicamente consultará el saldo de las cuentas de tipo:

```text
CREDIT_CARD
```

para calcular el patrimonio.

---

# Beneficios

La decisión permite:

- Un único modelo de cuentas.
- Un único modelo de movimientos.
- Un único modelo de transacciones.
- Un único cálculo de saldos.
- Un único flujo para transferencias.
- Un modelo más sencillo.
- Menor duplicación.
- Menor mantenimiento.
- Mayor consistencia del dominio.

---

# Consecuencias

## Positivas

- Menor cantidad de tablas.
- Menor cantidad de código.
- Reutilización de casos de uso.
- Reutilización de consultas.
- Reutilización de reportes.
- Flujo uniforme para todas las cuentas.
- Mejor integración con presupuestos y dashboard.

## Negativas

El dominio deberá conocer que:

```text
saldo negativo
```

significa deuda.

No representa un problema significativo porque esta regla pertenece naturalmente al tipo de cuenta.

---

# Reglas derivadas

## Regla 1

Una compra con tarjeta siempre genera un movimiento negativo.

---

## Regla 2

Un pago de tarjeta siempre genera una transferencia entre dos cuentas.

---

## Regla 3

Un pago de tarjeta nunca genera un gasto adicional.

---

## Regla 4

Las compras realizadas con tarjeta sí participan en presupuestos.

---

## Regla 5

Los pagos de tarjeta no participan en presupuestos.

---

## Regla 6

Las tarjetas pueden tener saldo positivo.

En ese caso no representan deuda.

---

## Regla 7

Una tarjeta archivada no acepta nuevos movimientos.

---

## Regla 8

El saldo nunca se almacena directamente.

Siempre se calcula mediante los movimientos confirmados.

---

# Impacto en otros documentos

Esta decisión afecta:

- `accounts.md`
- `transactions.md`
- `movements.md`
- `assets.md`
- `liabilities.md`
- `database.md`
- `bounded-contexts.md`

Todos estos documentos deberán mantenerse consistentes con este ADR.

---

# Decisión final

Se aprueba modelar las tarjetas de crédito como una especialización de **Financial Account** mediante el tipo:

```text
CREDIT_CARD
```

El saldo de la cuenta representará la deuda pendiente y será la única fuente de verdad para calcular obligaciones relacionadas con tarjetas de crédito.

Esta decisión simplifica el modelo del dominio, evita duplicidad de información y permite reutilizar toda la infraestructura de Money para operaciones presentes y futuras.
