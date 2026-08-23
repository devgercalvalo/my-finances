# Mis Finanzas

# Architecture Document

## Database Design

**Archivo:** `docs/02-architecture/database.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 10 de julio de 2026

---

# 1. Objetivo

Este documento define el diseño inicial de la base de datos de **Mis Finanzas**.

El modelo traduce los conceptos documentados en los contextos de dominio a una estructura relacional para PostgreSQL, manteniendo los siguientes objetivos:

- Preservar la integridad financiera.
- Mantener trazabilidad completa.
- Aislar la información de cada usuario.
- Evitar saldos inconsistentes.
- Soportar cuentas, transacciones y movimientos.
- Permitir presupuestos y metas.
- Representar activos y pasivos.
- Preparar el sistema para análisis financieros.
- Mantener compatibilidad con Supabase y Drizzle ORM.
- Evitar decisiones que limiten el crecimiento futuro.

La base de datos será una herramienta de persistencia y protección estructural.

Las reglas completas del negocio seguirán perteneciendo al dominio y a la capa de aplicación.

---

# 2. Motor de base de datos

El proyecto utilizará:

```text
PostgreSQL
```

La instancia será administrada inicialmente mediante Supabase.

PostgreSQL proporcionará:

- Transacciones ACID.
- Llaves foráneas.
- Restricciones.
- Índices.
- Tipos decimales exactos.
- Consultas analíticas.
- Políticas de seguridad a nivel de fila.
- Soporte para JSON cuando sea necesario.
- Integridad referencial.

---

# 3. Principios de diseño

## 3.1 El historial financiero es permanente

Los registros financieros confirmados no deberán eliminarse físicamente mediante operaciones ordinarias.

Las correcciones se realizarán mediante:

- Reversas.
- Ajustes.
- Cambios de estado.
- Nuevas valuaciones.
- Registros históricos.

---

## 3.2 Los saldos son calculados

El saldo de una cuenta no será la fuente de verdad persistida.

Se calculará mediante la suma de movimientos confirmados.

```text
Balance = Σ confirmed movements
```

Podrán existir proyecciones o cachés de lectura en el futuro, pero deberán poder reconstruirse desde los movimientos.

---

## 3.3 Los montos son exactos

No se utilizarán tipos de punto flotante para almacenar dinero.

Todos los montos monetarios se almacenarán mediante:

```sql
NUMERIC(19, 4)
```

Esta precisión permitirá manejar:

- Pesos y centavos.
- Monedas con más de dos decimales.
- Rendimientos.
- Tipos de cambio.
- Operaciones de inversión.

La escala definitiva podrá revisarse mediante ADR antes de iniciar operaciones de inversión avanzadas.

---

## 3.4 Toda cantidad tiene moneda

Los montos relevantes deberán estar asociados a un código de moneda.

Los códigos utilizarán el estándar ISO 4217.

Ejemplos:

```text
MXN
USD
EUR
```

Durante el MVP cada cuenta manejará una sola moneda.

---

## 3.5 Aislamiento por usuario

Toda información financiera deberá estar relacionada con un usuario propietario.

Las consultas deberán filtrar siempre por el usuario autenticado.

La protección se aplicará mediante:

- Validación en casos de uso.
- Condiciones en repositorios.
- Llaves foráneas.
- Políticas Row Level Security cuando corresponda.

---

## 3.6 Fechas técnicas en UTC

Los timestamps técnicos se almacenarán utilizando:

```sql
TIMESTAMPTZ
```

Ejemplos:

- `created_at`
- `updated_at`
- `confirmed_at`
- `reversed_at`

Las fechas financieras sin componente horario utilizarán:

```sql
DATE
```

Ejemplos:

- Fecha de adquisición.
- Fecha objetivo.
- Periodo presupuestal.
- Fecha de valuación.

---

## 3.7 Identificadores opacos

Las llaves primarias utilizarán UUID.

Tipo recomendado:

```sql
UUID
```

Su generación podrá realizarse mediante PostgreSQL o desde la aplicación.

Los identificadores no deberán contener información del usuario ni de la entidad.

---

# 4. Convenciones

## Tablas y columnas

Se utilizará `snake_case`.

```text
financial_accounts
account_id
created_at
```

## Llaves primarias

El nombre seguirá el patrón:

```text
<entity>_id
```

Ejemplos:

```text
account_id
transaction_id
movement_id
```

## Llaves foráneas

Conservarán el nombre de la entidad referenciada.

```text
user_id
account_id
category_id
```

## Timestamps de auditoría

Cuando corresponda, las tablas tendrán:

```text
created_at
updated_at
```

Los registros inmutables podrán omitir `updated_at`.

## Estados

Los estados se almacenarán como `VARCHAR`, acompañados por restricciones `CHECK`.

Inicialmente no se utilizarán enums nativos de PostgreSQL para facilitar cambios mediante migraciones.

---

# 5. Esquemas lógicos

La base de datos podrá utilizar el esquema PostgreSQL público durante el MVP, pero las tablas se organizarán conceptualmente por contexto.

```text
Identity
Money
Planning
Wealth
Insights
Automation
```

La separación inicial será lógica y se reflejará en:

- Nombres de tablas.
- Carpetas de Drizzle.
- Repositorios.
- Propiedad de los datos.
- Reglas de acceso.

No será obligatorio crear un esquema PostgreSQL independiente por Bounded Context durante el MVP.

---

# 6. Modelo general

```text
auth.users
    │
    ├── user_financial_profiles
    │
    ├── financial_accounts
    │       └── financial_movements
    │
    ├── financial_transactions
    │       └── financial_movements
    │
    ├── financial_categories
    │       └── financial_transactions
    │
    ├── budgets
    │       └── budget_categories
    │
    ├── financial_goals
    │       └── goal_contributions
    │
    ├── assets
    │       ├── asset_valuations
    │       └── asset_liabilities
    │
    └── liabilities
            └── liability_balance_history
```

---

# 7. Contexto Identity

Supabase Auth será propietario de las identidades autenticadas.

La tabla principal de autenticación será:

```text
auth.users
```

El proyecto no deberá modificar directamente su estructura.

La información específica de Mis Finanzas se almacenará en una tabla propia.

---

# 8. Tabla `user_financial_profiles`

## Propósito

Almacenar las preferencias financieras y regionales del usuario.

```sql
CREATE TABLE user_financial_profiles (
    user_id UUID NOT NULL,
    display_name VARCHAR(150) NULL,
    base_currency CHAR(3) NOT NULL DEFAULT 'MXN',
    locale VARCHAR(20) NOT NULL DEFAULT 'es-MX',
    time_zone VARCHAR(100) NOT NULL DEFAULT 'America/Mexico_City',
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id),

    CONSTRAINT fk_user_financial_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_user_financial_profiles_status
        CHECK (status IN ('ACTIVE', 'INACTIVE'))
);
```

## Reglas

- Cada usuario tendrá como máximo un perfil financiero.
- La moneda base no implica que todas las cuentas usen esa moneda.
- La zona horaria se utilizará para periodos mensuales y presentación.
- La eliminación de una identidad deberá tratarse mediante un flujo explícito de cuenta.

---

# 9. Contexto Money

El contexto Money será propietario de:

- Cuentas.
- Categorías.
- Transacciones.
- Movimientos.
- Saldos derivados.
- Reversas financieras.

---

# 10. Tabla `financial_accounts`

## Propósito

Representar los contenedores financieros del usuario.

```sql
CREATE TABLE financial_accounts (
    account_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    account_type VARCHAR(40) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    institution_name VARCHAR(150) NULL,
    description TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    opened_on DATE NULL,
    archived_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (account_id),

    CONSTRAINT fk_financial_accounts_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_financial_accounts_type
        CHECK (
            account_type IN (
                'BANK_ACCOUNT',
                'CASH',
                'DIGITAL_WALLET',
                'CREDIT_CARD',
                'INVESTMENT_ACCOUNT',
                'LOAN_ACCOUNT',
                'SAVINGS_ACCOUNT'
            )
        ),

    CONSTRAINT chk_financial_accounts_status
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'ARCHIVED'
            )
        ),

    CONSTRAINT chk_financial_accounts_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_financial_accounts_archived
        CHECK (
            status <> 'ARCHIVED'
            OR archived_at IS NOT NULL
        )
);
```

## Índices

```sql
CREATE INDEX idx_financial_accounts_user
    ON financial_accounts(user_id);

CREATE INDEX idx_financial_accounts_user_status
    ON financial_accounts(user_id, status);

CREATE INDEX idx_financial_accounts_user_type
    ON financial_accounts(user_id, account_type);
```

## Reglas

- El nombre no será necesariamente único.
- Una cuenta tendrá una sola moneda.
- Una cuenta con movimientos no deberá eliminarse físicamente.
- `CREDIT_CARD` representará deuda mediante saldo negativo.
- `LOAN_ACCOUNT` podrá existir inicialmente para flujos específicos, aunque los pasivos patrimoniales pertenezcan a Wealth.

---

# 11. Tabla `financial_categories`

## Propósito

Representar categorías jerárquicas de ingresos y gastos.

```sql
CREATE TABLE financial_categories (
    category_id UUID NOT NULL,
    user_id UUID NOT NULL,
    parent_category_id UUID NULL,
    name VARCHAR(120) NOT NULL,
    category_type VARCHAR(20) NOT NULL,
    description TEXT NULL,
    icon VARCHAR(100) NULL,
    color VARCHAR(20) NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (category_id),

    CONSTRAINT fk_financial_categories_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_financial_categories_parent
        FOREIGN KEY (parent_category_id)
        REFERENCES financial_categories(category_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_financial_categories_type
        CHECK (category_type IN ('INCOME', 'EXPENSE')),

    CONSTRAINT chk_financial_categories_status
        CHECK (status IN ('ACTIVE', 'INACTIVE')),

    CONSTRAINT chk_financial_categories_not_self_parent
        CHECK (category_id <> parent_category_id)
);
```

## Índices

```sql
CREATE INDEX idx_financial_categories_user
    ON financial_categories(user_id);

CREATE INDEX idx_financial_categories_parent
    ON financial_categories(parent_category_id);

CREATE INDEX idx_financial_categories_user_type_status
    ON financial_categories(user_id, category_type, status);
```

## Unicidad

Se recomienda evitar categorías duplicadas dentro del mismo nivel.

```sql
CREATE UNIQUE INDEX uq_financial_categories_root_name
    ON financial_categories(user_id, category_type, LOWER(name))
    WHERE parent_category_id IS NULL;

CREATE UNIQUE INDEX uq_financial_categories_child_name
    ON financial_categories(
        user_id,
        parent_category_id,
        category_type,
        LOWER(name)
    )
    WHERE parent_category_id IS NOT NULL;
```

## Reglas adicionales de dominio

La base de datos no puede validar fácilmente que:

- La categoría padre pertenezca al mismo usuario.
- La categoría padre tenga el mismo tipo.
- No existan ciclos de varios niveles.

Estas reglas deberán validarse en el dominio y en los casos de uso.

Podrá incorporarse una función o trigger si posteriormente se requiere protección adicional.

---

# 12. Tabla `financial_transactions`

## Propósito

Representar eventos financieros.

```sql
CREATE TABLE financial_transactions (
    transaction_id UUID NOT NULL,
    user_id UUID NOT NULL,
    category_id UUID NULL,
    transaction_type VARCHAR(40) NOT NULL,
    description VARCHAR(255) NOT NULL,
    notes TEXT NULL,
    operation_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reversed_transaction_id UUID NULL,
    confirmed_at TIMESTAMPTZ NULL,
    reversed_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (transaction_id),

    CONSTRAINT fk_financial_transactions_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_financial_transactions_category
        FOREIGN KEY (category_id)
        REFERENCES financial_categories(category_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_financial_transactions_reversed_transaction
        FOREIGN KEY (reversed_transaction_id)
        REFERENCES financial_transactions(transaction_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_financial_transactions_type
        CHECK (
            transaction_type IN (
                'INCOME',
                'EXPENSE',
                'TRANSFER',
                'CREDIT_CARD_PAYMENT',
                'ADJUSTMENT',
                'REVERSAL'
            )
        ),

    CONSTRAINT chk_financial_transactions_status
        CHECK (
            status IN (
                'PENDING',
                'CONFIRMED',
                'REVERSED',
                'CANCELLED'
            )
        ),

    CONSTRAINT chk_financial_transactions_confirmed_at
        CHECK (
            status <> 'CONFIRMED'
            OR confirmed_at IS NOT NULL
        ),

    CONSTRAINT chk_financial_transactions_reversed_at
        CHECK (
            status <> 'REVERSED'
            OR reversed_at IS NOT NULL
        ),

    CONSTRAINT chk_financial_transactions_reversal_reference
        CHECK (
            transaction_type <> 'REVERSAL'
            OR reversed_transaction_id IS NOT NULL
        ),

    CONSTRAINT chk_financial_transactions_not_self_reversal
        CHECK (
            transaction_id <> reversed_transaction_id
        )
);
```

## Índices

```sql
CREATE INDEX idx_financial_transactions_user_date
    ON financial_transactions(user_id, operation_date DESC);

CREATE INDEX idx_financial_transactions_user_status
    ON financial_transactions(user_id, status);

CREATE INDEX idx_financial_transactions_user_type
    ON financial_transactions(user_id, transaction_type);

CREATE INDEX idx_financial_transactions_category
    ON financial_transactions(category_id);

CREATE INDEX idx_financial_transactions_reversed_transaction
    ON financial_transactions(reversed_transaction_id);
```

## Categoría por tipo

Las siguientes reglas se aplicarán en dominio:

- `INCOME` podrá utilizar una categoría `INCOME`.
- `EXPENSE` deberá utilizar una categoría `EXPENSE`.
- `TRANSFER` no deberá tener categoría.
- `CREDIT_CARD_PAYMENT` no deberá tener categoría de gasto.
- `REVERSAL` conservará relación con la transacción original.
- `ADJUSTMENT` podrá requerir categoría según su finalidad.

---

# 13. Tabla `financial_movements`

## Propósito

Representar la afectación concreta de una transacción sobre una cuenta.

```sql
CREATE TABLE financial_movements (
    movement_id UUID NOT NULL,
    transaction_id UUID NOT NULL,
    account_id UUID NOT NULL,
    user_id UUID NOT NULL,
    amount NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (movement_id),

    CONSTRAINT fk_financial_movements_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES financial_transactions(transaction_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_financial_movements_account
        FOREIGN KEY (account_id)
        REFERENCES financial_accounts(account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_financial_movements_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_financial_movements_amount
        CHECK (amount <> 0),

    CONSTRAINT chk_financial_movements_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_financial_movements_status
        CHECK (
            status IN (
                'PENDING',
                'CONFIRMED',
                'REVERSED'
            )
        )
);
```

## Decisión sobre el signo

El campo `amount` será firmado.

```text
Valor positivo  → incrementa el saldo de la cuenta
Valor negativo  → disminuye el saldo de la cuenta
```

Ejemplos:

```text
Ingreso en BBVA:          +25,000
Compra con débito:         -1,500
Compra con tarjeta:          -800
Pago recibido en tarjeta:    +800
```

No se almacenará adicionalmente un campo `DEBIT` o `CREDIT`, porque sería redundante con el signo del monto.

La dirección podrá derivarse:

```text
amount > 0 → CREDIT
amount < 0 → DEBIT
```

## Índices

```sql
CREATE INDEX idx_financial_movements_transaction
    ON financial_movements(transaction_id);

CREATE INDEX idx_financial_movements_account
    ON financial_movements(account_id);

CREATE INDEX idx_financial_movements_user_account
    ON financial_movements(user_id, account_id);

CREATE INDEX idx_financial_movements_account_status
    ON financial_movements(account_id, status);
```

## Reglas

- El usuario del movimiento deberá coincidir con el usuario de la cuenta.
- El usuario del movimiento deberá coincidir con el usuario de la transacción.
- La moneda deberá coincidir con la moneda de la cuenta.
- Los movimientos confirmados no deberán actualizarse.
- Una transacción confirmada deberá tener movimientos confirmados.
- Los movimientos no deberán eliminarse físicamente.

Estas reglas serán validadas por la aplicación dentro de una transacción de base de datos.

---

# 14. Atomicidad de transacciones financieras

La creación o confirmación de una transacción financiera deberá ejecutarse dentro de una transacción PostgreSQL.

Ejemplo para una transferencia:

```text
BEGIN

1. Crear financial_transaction
2. Crear movimiento negativo en cuenta origen
3. Crear movimiento positivo en cuenta destino
4. Confirmar movimientos
5. Confirmar transacción

COMMIT
```

Ante cualquier error:

```text
ROLLBACK
```

Nunca deberá existir una transferencia parcialmente registrada.

---

# 15. Saldo de cuentas

El saldo se calculará utilizando únicamente movimientos confirmados.

```sql
SELECT
    account_id,
    COALESCE(SUM(amount), 0) AS balance
FROM financial_movements
WHERE account_id = :account_id
  AND status = 'CONFIRMED'
GROUP BY account_id;
```

## Vista opcional

Podrá crearse una vista:

```sql
CREATE VIEW account_balances AS
SELECT
    a.account_id,
    a.user_id,
    a.currency_code,
    COALESCE(
        SUM(m.amount) FILTER (
            WHERE m.status = 'CONFIRMED'
        ),
        0
    ) AS balance
FROM financial_accounts a
LEFT JOIN financial_movements m
    ON m.account_id = a.account_id
GROUP BY
    a.account_id,
    a.user_id,
    a.currency_code;
```

Esta vista será de lectura.

No almacenará ni modificará saldos.

---

# 16. Saldos iniciales

El saldo inicial de una cuenta deberá representarse mediante una transacción.

Tipo recomendado:

```text
ADJUSTMENT
```

Ejemplo:

```text
Transacción: Saldo inicial de BBVA
Movimiento: BBVA +15,000 MXN
```

No existirá una columna `initial_balance` en `financial_accounts`.

Esto mantiene una sola fuente de verdad.

---

# 17. Transferencias

Durante el MVP una transferencia tendrá exactamente dos movimientos.

```text
Cuenta origen:  monto negativo
Cuenta destino: monto positivo
```

Para cuentas con la misma moneda:

```text
SUM(movements.amount) = 0
```

Cuando se soporte conversión de moneda, los movimientos podrán tener importes distintos y deberá registrarse información adicional:

- Tipo de cambio.
- Moneda origen.
- Moneda destino.
- Comisión.
- Fecha del tipo de cambio.

La conversión de moneda no formará parte del primer incremento.

---

# 18. Compra con tarjeta de crédito

Una compra con tarjeta se representará como:

```text
financial_transaction
type = EXPENSE

financial_movement
account = CREDIT_CARD
amount = negativo
```

Ejemplo:

```text
Amazon: -1,450 MXN en HSBC Crédito
```

Esto incrementará la deuda porque el saldo de la tarjeta se volverá más negativo.

---

# 19. Pago de tarjeta

Un pago de tarjeta se representará como:

```text
financial_transaction
type = CREDIT_CARD_PAYMENT
```

Movimientos:

```text
Cuenta bancaria: monto negativo
Tarjeta:         monto positivo
```

Ejemplo:

```text
BBVA:         -3,500
HSBC Crédito: +3,500
```

No deberá asociarse una categoría de gasto.

El gasto ya se registró al momento de la compra.

---

# 20. Reversas

Una reversa será una nueva transacción.

La transacción de reversa deberá:

- Referenciar la transacción original.
- Generar movimientos opuestos.
- Conservar la misma moneda por cuenta.
- Cambiar la transacción original a `REVERSED`.
- Mantener ambos registros.

Ejemplo:

```text
Original:
BBVA -500

Reversa:
BBVA +500
```

No deberán actualizarse los importes originales.

---

# 21. Contexto Planning

Planning será propietario de:

- Presupuestos.
- Relación entre presupuestos y categorías.
- Metas.
- Aportaciones a metas.

---

# 22. Tabla `budgets`

## Propósito

Representar límites planeados de gasto para un periodo.

```sql
CREATE TABLE budgets (
    budget_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    period_type VARCHAR(30) NOT NULL DEFAULT 'MONTHLY',
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    amount NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    warning_percentage NUMERIC(5, 2) NOT NULL DEFAULT 80.00,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (budget_id),

    CONSTRAINT fk_budgets_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_budgets_period_type
        CHECK (period_type IN ('MONTHLY')),

    CONSTRAINT chk_budgets_dates
        CHECK (period_end >= period_start),

    CONSTRAINT chk_budgets_amount
        CHECK (amount > 0),

    CONSTRAINT chk_budgets_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_budgets_warning_percentage
        CHECK (
            warning_percentage > 0
            AND warning_percentage <= 100
        ),

    CONSTRAINT chk_budgets_status
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'COMPLETED'
            )
        )
);
```

## Índices

```sql
CREATE INDEX idx_budgets_user_period
    ON budgets(user_id, period_start, period_end);

CREATE INDEX idx_budgets_user_status
    ON budgets(user_id, status);
```

---

# 23. Tabla `budget_categories`

## Propósito

Relacionar presupuestos con categorías de gasto.

Aunque el MVP podrá usar una sola categoría, el modelo permitirá varias desde el inicio.

```sql
CREATE TABLE budget_categories (
    budget_id UUID NOT NULL,
    category_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (budget_id, category_id),

    CONSTRAINT fk_budget_categories_budget
        FOREIGN KEY (budget_id)
        REFERENCES budgets(budget_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_budget_categories_category
        FOREIGN KEY (category_id)
        REFERENCES financial_categories(category_id)
        ON DELETE RESTRICT
);
```

## Reglas

- Solo deberán utilizarse categorías `EXPENSE`.
- El presupuesto y la categoría deberán pertenecer al mismo usuario.
- Un presupuesto deberá tener al menos una categoría antes de activarse.
- El consumo se calculará desde las transacciones confirmadas de Money.
- Las subcategorías podrán incluirse según una regla explícita del presupuesto.

---

# 24. Consumo de presupuesto

El consumo no será capturado manualmente.

Se calculará con base en:

- Transacciones `EXPENSE`.
- Estado `CONFIRMED`.
- Fecha dentro del periodo.
- Categoría asociada.
- Moneda compatible.

```text
Consumed amount =
SUM(expense transactions matching budget categories)
```

Las transferencias y pagos de tarjeta no consumirán presupuesto.

---

# 25. Tabla `financial_goals`

## Propósito

Representar objetivos financieros.

```sql
CREATE TABLE financial_goals (
    goal_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    goal_type VARCHAR(40) NOT NULL DEFAULT 'GENERAL',
    target_amount NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    target_date DATE NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    completed_at TIMESTAMPTZ NULL,
    cancelled_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (goal_id),

    CONSTRAINT fk_financial_goals_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_financial_goals_type
        CHECK (
            goal_type IN (
                'GENERAL',
                'SAVINGS',
                'PURCHASE',
                'TRAVEL',
                'EDUCATION',
                'EMERGENCY_FUND',
                'RETIREMENT'
            )
        ),

    CONSTRAINT chk_financial_goals_amount
        CHECK (target_amount > 0),

    CONSTRAINT chk_financial_goals_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_financial_goals_priority
        CHECK (
            priority IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        ),

    CONSTRAINT chk_financial_goals_status
        CHECK (
            status IN (
                'ACTIVE',
                'PAUSED',
                'COMPLETED',
                'CANCELLED'
            )
        ),

    CONSTRAINT chk_financial_goals_completed_at
        CHECK (
            status <> 'COMPLETED'
            OR completed_at IS NOT NULL
        ),

    CONSTRAINT chk_financial_goals_cancelled_at
        CHECK (
            status <> 'CANCELLED'
            OR cancelled_at IS NOT NULL
        )
);
```

## Índices

```sql
CREATE INDEX idx_financial_goals_user_status
    ON financial_goals(user_id, status);

CREATE INDEX idx_financial_goals_user_target_date
    ON financial_goals(user_id, target_date);
```

---

# 26. Tabla `goal_contributions`

## Propósito

Relacionar aportaciones reales con una meta.

```sql
CREATE TABLE goal_contributions (
    contribution_id UUID NOT NULL,
    goal_id UUID NOT NULL,
    user_id UUID NOT NULL,
    transaction_id UUID NOT NULL,
    amount NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    contribution_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (contribution_id),

    CONSTRAINT fk_goal_contributions_goal
        FOREIGN KEY (goal_id)
        REFERENCES financial_goals(goal_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_goal_contributions_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_goal_contributions_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES financial_transactions(transaction_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_goal_contributions_amount
        CHECK (amount > 0),

    CONSTRAINT chk_goal_contributions_currency
        CHECK (currency_code ~ '^[A-Z]{3}$')
);
```

## Índices

```sql
CREATE INDEX idx_goal_contributions_goal
    ON goal_contributions(goal_id);

CREATE INDEX idx_goal_contributions_transaction
    ON goal_contributions(transaction_id);
```

## Reglas

- Toda aportación deberá relacionarse con una transacción real.
- La meta, aportación y transacción deberán pertenecer al mismo usuario.
- La moneda deberá coincidir con la moneda de la meta durante el MVP.
- Una transacción podrá contribuir a una o varias metas solo mediante una decisión explícita.
- La suma de aportaciones asociadas no deberá superar el monto financiero aplicable de la transacción.

---

# 27. Progreso de metas

El progreso se calculará desde las aportaciones válidas.

```sql
SELECT
    goal_id,
    COALESCE(SUM(amount), 0) AS accumulated_amount
FROM goal_contributions
GROUP BY goal_id;
```

El porcentaje de avance será:

```text
accumulated_amount / target_amount × 100
```

No se almacenará una columna editable de progreso.

---

# 28. Contexto Wealth

Wealth será propietario de:

- Activos.
- Valuaciones.
- Pasivos.
- Historial del saldo de pasivos.
- Relaciones entre activos y pasivos.
- Patrimonio derivado.

---

# 29. Tabla `assets`

## Propósito

Representar bienes y recursos patrimoniales.

```sql
CREATE TABLE assets (
    asset_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    asset_type VARCHAR(40) NOT NULL,
    description TEXT NULL,
    currency_code CHAR(3) NOT NULL,
    acquisition_date DATE NULL,
    acquisition_value NUMERIC(19, 4) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    sold_at TIMESTAMPTZ NULL,
    disposed_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (asset_id),

    CONSTRAINT fk_assets_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_assets_type
        CHECK (
            asset_type IN (
                'CASH',
                'INVESTMENT',
                'REAL_ESTATE',
                'VEHICLE',
                'BUSINESS',
                'OTHER'
            )
        ),

    CONSTRAINT chk_assets_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_assets_acquisition_value
        CHECK (
            acquisition_value IS NULL
            OR acquisition_value >= 0
        ),

    CONSTRAINT chk_assets_status
        CHECK (
            status IN (
                'ACTIVE',
                'SOLD',
                'DISPOSED'
            )
        ),

    CONSTRAINT chk_assets_sold_at
        CHECK (
            status <> 'SOLD'
            OR sold_at IS NOT NULL
        ),

    CONSTRAINT chk_assets_disposed_at
        CHECK (
            status <> 'DISPOSED'
            OR disposed_at IS NOT NULL
        )
);
```

## Índices

```sql
CREATE INDEX idx_assets_user_status
    ON assets(user_id, status);

CREATE INDEX idx_assets_user_type
    ON assets(user_id, asset_type);
```

## Observación sobre `CASH`

Las cuentas financieras de Money ya representan dinero líquido.

No deberán duplicarse como activos manuales en Wealth.

El tipo `CASH` se reservará para activos líquidos que no sean representados por una cuenta, y su uso deberá justificarse.

---

# 30. Tabla `asset_valuations`

## Propósito

Mantener el historial del valor de un activo.

```sql
CREATE TABLE asset_valuations (
    valuation_id UUID NOT NULL,
    asset_id UUID NOT NULL,
    user_id UUID NOT NULL,
    valuation_date DATE NOT NULL,
    value NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    source VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    notes TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (valuation_id),

    CONSTRAINT fk_asset_valuations_asset
        FOREIGN KEY (asset_id)
        REFERENCES assets(asset_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_asset_valuations_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_asset_valuations_value
        CHECK (value >= 0),

    CONSTRAINT chk_asset_valuations_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_asset_valuations_source
        CHECK (
            source IN (
                'MANUAL',
                'PURCHASE',
                'MARKET',
                'ESTIMATE',
                'IMPORT'
            )
        )
);
```

## Unicidad

```sql
CREATE UNIQUE INDEX uq_asset_valuations_asset_date_source
    ON asset_valuations(asset_id, valuation_date, source);
```

## Índices

```sql
CREATE INDEX idx_asset_valuations_asset_date
    ON asset_valuations(asset_id, valuation_date DESC);
```

## Reglas

- Las valuaciones no deberán actualizarse para reemplazar historial.
- Una corrección deberá registrarse mediante una nueva valuación o un flujo explícito.
- La moneda deberá coincidir con la del activo durante el MVP.
- La valuación actual será la más reciente por fecha.

---

# 31. Tabla `liabilities`

## Propósito

Representar obligaciones patrimoniales.

```sql
CREATE TABLE liabilities (
    liability_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    liability_type VARCHAR(40) NOT NULL,
    description TEXT NULL,
    original_amount NUMERIC(19, 4) NULL,
    currency_code CHAR(3) NOT NULL,
    contracted_on DATE NULL,
    estimated_payoff_date DATE NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    paid_at TIMESTAMPTZ NULL,
    cancelled_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (liability_id),

    CONSTRAINT fk_liabilities_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_liabilities_type
        CHECK (
            liability_type IN (
                'MORTGAGE',
                'AUTO_LOAN',
                'PERSONAL_LOAN',
                'BUSINESS_LOAN',
                'FAMILY_LOAN',
                'OTHER'
            )
        ),

    CONSTRAINT chk_liabilities_original_amount
        CHECK (
            original_amount IS NULL
            OR original_amount >= 0
        ),

    CONSTRAINT chk_liabilities_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_liabilities_status
        CHECK (
            status IN (
                'ACTIVE',
                'PAID',
                'CANCELLED'
            )
        ),

    CONSTRAINT chk_liabilities_paid_at
        CHECK (
            status <> 'PAID'
            OR paid_at IS NOT NULL
        ),

    CONSTRAINT chk_liabilities_cancelled_at
        CHECK (
            status <> 'CANCELLED'
            OR cancelled_at IS NOT NULL
        )
);
```

## Índices

```sql
CREATE INDEX idx_liabilities_user_status
    ON liabilities(user_id, status);

CREATE INDEX idx_liabilities_user_type
    ON liabilities(user_id, liability_type);
```

---

# 32. Tabla `liability_balance_history`

## Propósito

Mantener el historial del saldo pendiente de un pasivo.

```sql
CREATE TABLE liability_balance_history (
    liability_balance_id UUID NOT NULL,
    liability_id UUID NOT NULL,
    user_id UUID NOT NULL,
    balance_date DATE NOT NULL,
    outstanding_balance NUMERIC(19, 4) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    source VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    transaction_id UUID NULL,
    notes TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (liability_balance_id),

    CONSTRAINT fk_liability_balance_history_liability
        FOREIGN KEY (liability_id)
        REFERENCES liabilities(liability_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_liability_balance_history_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_liability_balance_history_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES financial_transactions(transaction_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_liability_balance_history_balance
        CHECK (outstanding_balance >= 0),

    CONSTRAINT chk_liability_balance_history_currency
        CHECK (currency_code ~ '^[A-Z]{3}$'),

    CONSTRAINT chk_liability_balance_history_source
        CHECK (
            source IN (
                'MANUAL',
                'PAYMENT',
                'IMPORT',
                'ADJUSTMENT'
            )
        )
);
```

## Índices

```sql
CREATE INDEX idx_liability_balance_history_liability_date
    ON liability_balance_history(
        liability_id,
        balance_date DESC
    );

CREATE INDEX idx_liability_balance_history_transaction
    ON liability_balance_history(transaction_id);
```

## Reglas

- El saldo actual será el último registro por fecha.
- El saldo pendiente no podrá ser negativo.
- Cuando el saldo llegue a cero, el pasivo podrá cambiar a `PAID`.
- Un pago en Money podrá originar un registro de saldo en Wealth.
- No se editará el historial para reemplazar valores previos.

---

# 33. Tabla `asset_liabilities`

## Propósito

Relacionar activos con pasivos.

Ejemplos:

- Casa con hipoteca.
- Automóvil con crédito automotriz.

```sql
CREATE TABLE asset_liabilities (
    asset_id UUID NOT NULL,
    liability_id UUID NOT NULL,
    relationship_type VARCHAR(30) NOT NULL DEFAULT 'FINANCES',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (asset_id, liability_id),

    CONSTRAINT fk_asset_liabilities_asset
        FOREIGN KEY (asset_id)
        REFERENCES assets(asset_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_asset_liabilities_liability
        FOREIGN KEY (liability_id)
        REFERENCES liabilities(liability_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_asset_liabilities_relationship
        CHECK (
            relationship_type IN (
                'FINANCES',
                'SECURED_BY',
                'RELATED'
            )
        )
);
```

## Reglas

- El activo y el pasivo deberán pertenecer al mismo usuario.
- La relación no modificará automáticamente el valor de ninguno.
- El patrimonio considerará ambos por separado.

---

# 34. Tarjetas de crédito y pasivos

Las tarjetas de crédito no se duplicarán en `liabilities`.

Su deuda será calculada desde cuentas `CREDIT_CARD`.

Para el patrimonio:

```text
Credit card liability =
absolute value of negative confirmed balance
```

Ejemplo:

```text
HSBC Crédito balance = -12,500

Pasivo patrimonial = 12,500
```

Si una tarjeta presenta un saldo positivo, no deberá considerarse pasivo.

---

# 35. Cálculo de patrimonio

El patrimonio neto será un valor derivado.

```text
Net Worth =
Liquid account balances
+ Latest active asset valuations
- Credit card debt
- Latest active liability balances
```

La implementación deberá evitar duplicar:

- Cuentas de inversión registradas también como activos.
- Dinero en banco registrado como activo manual.
- Tarjetas registradas nuevamente como pasivos.

La estrategia detallada del cálculo podrá documentarse en el contexto Wealth o mediante un ADR.

---

# 36. Contexto Insights

Durante el MVP, Insights no necesitará ser propietario de tablas principales.

Las métricas se calcularán desde Money, Planning y Wealth.

Podrán agregarse posteriormente:

```text
financial_metric_snapshots
generated_insights
financial_alerts
recommendations
```

Estas tablas no deberán convertirse en fuente de verdad financiera.

---

# 37. Contexto Automation

Automation no forma parte de la primera implementación del núcleo.

En futuras fases podrá requerir:

```text
imports
imported_records
categorization_rules
reconciliation_matches
recurring_transaction_rules
review_queue_items
```

Los registros importados no crearán movimientos directamente.

Deberán pasar por los casos de uso de Money.

---

# 38. Auditoría

Las tablas operativas incluirán al menos:

```text
created_at
updated_at
```

Los registros financieros inmutables incluirán principalmente:

```text
created_at
```

En futuras versiones podrá incorporarse:

```text
created_by
updated_by
source
correlation_id
request_id
```

La identidad del propietario no sustituye al actor de auditoría.

---

# 39. Eliminación lógica

No se agregará automáticamente una columna genérica `deleted_at` a todas las tablas.

Cada agregado utilizará estados coherentes con el dominio.

Ejemplos:

```text
Account     → ARCHIVED
Category    → INACTIVE
Transaction → REVERSED o CANCELLED
Goal        → CANCELLED
Asset       → SOLD o DISPOSED
Liability   → PAID o CANCELLED
```

Esto expresa mejor el significado del cambio.

---

# 40. Políticas de eliminación referencial

## `ON DELETE RESTRICT`

Será la opción predeterminada para información financiera.

Se utilizará en:

- Cuentas.
- Transacciones.
- Movimientos.
- Categorías utilizadas.
- Activos.
- Pasivos.
- Metas con aportaciones.

## `ON DELETE CASCADE`

Solo se utilizará cuando el registro hijo no tenga significado independiente.

Ejemplos:

- Perfil financiero al eliminar la identidad.
- Relación `budget_categories` al eliminar un presupuesto no utilizado.

La eliminación de usuarios deberá seguir un procedimiento controlado y no depender únicamente de cascadas.

---

# 41. Row Level Security

Supabase permite aplicar Row Level Security.

Las tablas con información del usuario deberán habilitar RLS cuando sean accesibles mediante clientes Supabase.

Ejemplo conceptual:

```sql
ALTER TABLE financial_accounts ENABLE ROW LEVEL SECURITY;
```

Política conceptual:

```sql
CREATE POLICY financial_accounts_select_own
ON financial_accounts
FOR SELECT
USING (auth.uid() = user_id);
```

Deberán existir políticas equivalentes para:

- Lectura.
- Inserción.
- Actualización.
- Cuando corresponda, eliminación controlada.

## Regla

RLS será una segunda barrera.

La aplicación deberá seguir validando propiedad y autorización.

---

# 42. Acceso desde servidor

Las operaciones privilegiadas deberán ejecutarse desde el servidor.

El cliente no deberá:

- Consultar tablas financieras con credenciales administrativas.
- Enviar un `user_id` confiable.
- Crear movimientos directamente.
- Confirmar transacciones sin pasar por casos de uso.
- Modificar balances históricos.

La identidad se obtendrá desde la sesión autenticada.

---

# 43. Integridad entre usuario y relaciones

Muchas tablas contienen `user_id` además de las llaves foráneas funcionales.

Esto permite:

- Filtrar eficientemente por propietario.
- Aplicar RLS.
- Simplificar auditoría.
- Proteger el aislamiento.

Sin embargo, PostgreSQL no validará automáticamente que todas las referencias pertenezcan al mismo usuario mediante llaves foráneas simples.

La aplicación deberá garantizar, por ejemplo, que:

```text
movement.user_id
=
transaction.user_id
=
account.user_id
```

En fases posteriores podrán utilizarse llaves compuestas o triggers si se requiere protección adicional.

---

# 44. Alternativa de llaves compuestas

Para aumentar la protección estructural, una versión futura podría definir restricciones únicas:

```sql
UNIQUE (account_id, user_id)
UNIQUE (transaction_id, user_id)
```

Y referencias compuestas desde movimientos.

Ejemplo conceptual:

```sql
FOREIGN KEY (account_id, user_id)
REFERENCES financial_accounts(account_id, user_id)
```

Esta opción aporta mayor integridad, pero incrementa la complejidad de Drizzle y las migraciones.

Se evaluará antes de implementar las tablas definitivas.

---

# 45. Inmutabilidad

PostgreSQL no hará que una fila sea automáticamente inmutable.

La protección se implementará mediante:

1. Reglas de dominio.
2. Repositorios sin operaciones de edición indebidas.
3. Casos de uso explícitos.
4. Permisos de base de datos.
5. Pruebas.
6. Triggers opcionales para información crítica.

Tablas candidatas a mayor protección:

- `financial_movements`
- `asset_valuations`
- `liability_balance_history`
- `goal_contributions`

---

# 46. Concurrencia

Las operaciones financieras deberán considerar concurrencia.

Casos relevantes:

- Confirmar una transacción dos veces.
- Revertir una transacción ya revertida.
- Registrar simultáneamente movimientos en una cuenta.
- Liquidar una meta dos veces.
- Actualizar un pasivo desde dos procesos.

Se utilizarán según el caso:

- Transacciones PostgreSQL.
- Condiciones de estado.
- Actualizaciones condicionales.
- Restricciones únicas.
- Bloqueos cuando sean necesarios.
- Idempotency keys para integraciones futuras.

---

# 47. Idempotencia

Durante el MVP manual no será obligatorio un identificador de idempotencia en todas las transacciones.

Sin embargo, deberá incorporarse antes de:

- Importaciones.
- Webhooks.
- Sincronización bancaria.
- Operaciones recurrentes.
- Aplicación móvil con reintentos automáticos.

Campo futuro sugerido:

```text
idempotency_key
```

Con índice único por usuario y origen.

---

# 48. Índices

Los índices deberán responder a consultas reales.

Los principales patrones serán:

- Entidades por usuario.
- Transacciones por usuario y fecha.
- Movimientos por cuenta.
- Categorías por usuario y tipo.
- Presupuestos por periodo.
- Metas por estado.
- Valuaciones por fecha.
- Saldos de pasivos por fecha.

No se agregarán índices sin conocer su propósito.

Los índices deberán revisarse con planes de ejecución cuando aumente el volumen.

---

# 49. Paginación

Los historiales financieros deberán ser paginados.

Para transacciones se recomienda ordenar por:

```text
operation_date DESC
created_at DESC
transaction_id DESC
```

En el MVP podrá utilizarse paginación por página.

Para volúmenes mayores se preferirá cursor pagination.

Los filtros podrán incluir:

- Rango de fechas.
- Cuenta.
- Categoría.
- Tipo.
- Estado.
- Texto.
- Monto mínimo y máximo.

---

# 50. Consultas analíticas

Las consultas del dashboard podrán utilizar SQL optimizado sin cargar agregados completos.

Ejemplos:

- Ingresos mensuales.
- Gastos mensuales.
- Capacidad de ahorro.
- Gastos por categoría.
- Saldo por cuenta.
- Evolución patrimonial.

Estas consultas deberán:

- Ser de solo lectura.
- Mantener un propietario funcional.
- No duplicar reglas de escritura.
- Utilizar transacciones confirmadas.
- Respetar moneda y periodo.

---

# 51. Moneda base y conversión

Durante el MVP:

- Cada cuenta tendrá una moneda.
- Cada presupuesto tendrá una moneda.
- Cada meta tendrá una moneda.
- Cada activo y pasivo tendrá una moneda.
- Los cálculos consolidados priorizarán la moneda base del usuario.
- Podrá limitarse inicialmente el MVP a una sola moneda operativa por usuario.

Antes de consolidar distintas monedas deberá existir:

```text
exchange_rates
```

Con al menos:

- Moneda origen.
- Moneda destino.
- Tipo de cambio.
- Fecha.
- Fuente.

No deberán sumarse importes de monedas distintas sin conversión explícita.

---

# 52. Tabla futura `exchange_rates`

Diseño conceptual:

```sql
CREATE TABLE exchange_rates (
    exchange_rate_id UUID NOT NULL,
    base_currency CHAR(3) NOT NULL,
    quote_currency CHAR(3) NOT NULL,
    rate NUMERIC(24, 10) NOT NULL,
    rate_date DATE NOT NULL,
    source VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (exchange_rate_id),

    CONSTRAINT chk_exchange_rates_rate
        CHECK (rate > 0),

    CONSTRAINT chk_exchange_rates_currencies
        CHECK (base_currency <> quote_currency)
);
```

No forma parte del MVP inicial.

---

# 53. Datos sensibles

No deberán persistirse innecesariamente:

- Contraseñas.
- Números completos de tarjetas.
- CVV.
- Tokens bancarios sin cifrado.
- Estados de cuenta sin protección.
- Información de autenticación duplicada.

Para identificar productos financieros podrán utilizarse datos parciales:

```text
HSBC 2Now •••• 1234
```

El número enmascarado será opcional y no deberá permitir reconstruir el número real.

---

# 54. Cifrado

Supabase y PostgreSQL administrado proporcionarán cifrado en tránsito y mecanismos de cifrado de almacenamiento.

Los campos altamente sensibles que se incorporen en el futuro podrán requerir cifrado a nivel de aplicación.

Toda incorporación de datos bancarios sensibles deberá revisarse mediante un ADR de seguridad.

---

# 55. Backups

Los backups dependerán inicialmente de las capacidades del plan de Supabase.

Antes de almacenar información financiera indispensable deberá documentarse:

- Frecuencia de respaldo.
- Retención.
- Restauración.
- Exportación.
- Recuperación ante errores.

El usuario deberá poder exportar sus datos en una fase futura.

---

# 56. Migraciones

Las migraciones serán administradas mediante Drizzle Kit.

Ubicación:

```text
drizzle/migrations/
```

## Reglas

- Toda migración deberá versionarse.
- Las migraciones deberán revisarse antes de aplicarse.
- No se modificarán migraciones ya aplicadas en entornos compartidos.
- Los cambios destructivos requerirán una estrategia explícita.
- Las columnas nuevas obligatorias deberán considerar datos existentes.
- Los cambios de precisión monetaria requerirán pruebas.
- Los renombres deberán preservar información.
- Producción no deberá depender de sincronización automática no revisada.

---

# 57. Semillas

El proyecto podrá incluir datos iniciales para:

- Categorías sugeridas.
- Configuraciones técnicas.
- Datos de desarrollo.
- Escenarios de pruebas.

Las semillas no deberán incluir información personal real.

Las categorías predeterminadas deberán poder copiarse al espacio del usuario, no compartirse de manera mutable entre todos los usuarios sin una decisión explícita.

---

# 58. Estrategia de categorías iniciales

Podrá existir un catálogo de plantillas separado en el futuro:

```text
category_templates
```

Al crear un usuario, las plantillas podrán generar categorías propias.

Esto permitirá:

- Personalización.
- Desactivación individual.
- Cambio de nombre.
- Jerarquías por usuario.
- Evolución independiente.

No se recomienda que todas las transacciones apunten a un único catálogo global mutable.

---

# 59. Vistas y materialización

Durante el MVP podrán utilizarse vistas normales para:

- Saldos.
- Resumen mensual.
- Patrimonio.
- Consumo de presupuesto.

Las vistas materializadas solo se incorporarán si las consultas se vuelven costosas.

Toda vista materializada deberá:

- Tener estrategia de actualización.
- Poder reconstruirse.
- No ser fuente de verdad para escrituras.
- Mantener consistencia aceptable para su finalidad.

---

# 60. Nombres técnicos propuestos

| Dominio                      | Tabla                       |
| ---------------------------- | --------------------------- |
| User Financial Profile       | `user_financial_profiles`   |
| Account                      | `financial_accounts`        |
| Category                     | `financial_categories`      |
| Transaction                  | `financial_transactions`    |
| Movement                     | `financial_movements`       |
| Budget                       | `budgets`                   |
| Budget Category              | `budget_categories`         |
| Goal                         | `financial_goals`           |
| Goal Contribution            | `goal_contributions`        |
| Asset                        | `assets`                    |
| Asset Valuation              | `asset_valuations`          |
| Liability                    | `liabilities`               |
| Liability Balance            | `liability_balance_history` |
| Asset-Liability Relationship | `asset_liabilities`         |

---

# 61. Orden recomendado de migraciones

```text
001 extensions and shared functions
002 user_financial_profiles
003 financial_accounts
004 financial_categories
005 financial_transactions
006 financial_movements
007 budgets
008 budget_categories
009 financial_goals
010 goal_contributions
011 assets
012 asset_valuations
013 liabilities
014 liability_balance_history
015 asset_liabilities
016 views
017 row level security policies
018 seed templates
```

El orden definitivo dependerá de las migraciones generadas por Drizzle.

---

# 62. Restricciones no cubiertas exclusivamente por SQL

Las siguientes reglas deberán permanecer en dominio o aplicación:

- Una transferencia usa cuentas diferentes.
- Las cuentas de una transferencia pertenecen al mismo usuario.
- Una categoría coincide con el tipo de transacción.
- Una cuenta inactiva no recibe movimientos.
- Un pago de tarjeta utiliza una cuenta `CREDIT_CARD`.
- Una reversa reproduce importes opuestos.
- Una transacción revertida no puede revertirse nuevamente.
- La moneda del movimiento coincide con la cuenta.
- Una meta completada no recibe aportaciones sin reactivarse.
- Un presupuesto solo utiliza categorías de gasto.
- Un activo no se duplica con una cuenta financiera.
- Una tarjeta no se duplica como pasivo.
- Las relaciones entre contextos pertenecen al mismo usuario.

---

# 63. Pruebas de base de datos

Deberán existir pruebas de integración para:

- Crear y consultar cuentas.
- Persistir transacciones con movimientos.
- Ejecutar transferencias atómicas.
- Revertir transacciones.
- Calcular saldos.
- Validar restricciones.
- Consultar consumo de presupuestos.
- Calcular avance de metas.
- Recuperar última valuación.
- Recuperar saldo actual de pasivos.
- Verificar aislamiento entre usuarios.
- Validar políticas RLS.

Las pruebas no deberán ejecutarse contra producción.

---

# 64. Datos de prueba

Las fábricas y fixtures deberán utilizar:

- UUID generados.
- Monedas controladas.
- Fechas deterministas.
- Usuarios ficticios.
- Montos conocidos.
- Descripciones no sensibles.

Ejemplo:

```text
User A
BBVA MXN
Income +20,000
Expense -5,000
Expected balance 15,000
```

---

# 65. Riesgos del modelo

## Duplicación entre Money y Wealth

Una cuenta o inversión podría registrarse nuevamente como activo.

Mitigación:

- Reglas claras de propiedad.
- Tipos de origen.
- Cálculo patrimonial centralizado.
- UI que evite duplicados.

## Multi-moneda

La suma directa de monedas distintas produciría indicadores incorrectos.

Mitigación:

- Validar monedas.
- Limitar el MVP.
- Incorporar tipos de cambio antes de consolidar.

## Cálculo de saldo a gran escala

Sumar todos los movimientos puede volverse costoso.

Mitigación futura:

- Índices.
- Snapshots.
- Vistas materializadas.
- Saldos proyectados reconstruibles.

## Inmutabilidad

Una actualización accidental podría alterar historial.

Mitigación:

- APIs de repositorio limitadas.
- Permisos.
- Pruebas.
- Triggers para tablas críticas si son necesarios.

## Eliminación de usuario

Eliminar una identidad puede afectar datos financieros históricos.

Mitigación:

- Flujo explícito.
- Exportación previa.
- Retención definida.
- Borrado controlado.

---

# 66. Decisiones principales

## DB-001

PostgreSQL será la base de datos principal.

## DB-002

Los identificadores serán UUID.

## DB-003

Los montos utilizarán `NUMERIC(19, 4)`.

## DB-004

Los saldos serán calculados desde movimientos confirmados.

## DB-005

Los movimientos utilizarán importes firmados.

## DB-006

No se almacenará un campo redundante de dirección débito/crédito.

## DB-007

Toda cuenta manejará una sola moneda.

## DB-008

Las tarjetas de crédito serán cuentas con saldo negativo.

## DB-009

Los pagos de tarjeta se registrarán como transferencias financieras, no como gastos.

## DB-010

Las transacciones financieras se persistirán atómicamente.

## DB-011

Las reversas serán nuevas transacciones con movimientos opuestos.

## DB-012

Las categorías serán jerárquicas y propiedad del usuario.

## DB-013

Los presupuestos podrán relacionarse con varias categorías.

## DB-014

Las aportaciones a metas deberán referenciar transacciones reales.

## DB-015

Los activos y pasivos conservarán historial de valuación o saldo.

## DB-016

Las tarjetas de crédito no se duplicarán en `liabilities`.

## DB-017

El patrimonio será calculado y deberá evitar duplicidades.

## DB-018

RLS complementará la autorización de aplicación.

## DB-019

Los registros financieros confirmados no se eliminarán físicamente mediante operaciones ordinarias.

## DB-020

Drizzle administrará esquema y migraciones, pero sus modelos no sustituirán al dominio.

---

# 67. Decisiones pendientes

Los siguientes temas requerirán un ADR o diseño adicional:

- Precisión definitiva de los montos monetarios.
- Estrategia completa de multi-moneda.
- Uso de referencias compuestas con `user_id`.
- Protección mediante triggers para movimientos inmutables.
- Estrategia de snapshots de saldos.
- Tratamiento detallado de cuentas de inversión.
- Relación entre transacciones y posiciones de inversión.
- Inclusión automática de subcategorías en presupuestos.
- Distribución de una transacción entre varias categorías.
- Aportaciones parciales a varias metas.
- Exportación y eliminación definitiva de datos.
- Política de backups.
- Estrategia de conciliación bancaria.
- Idempotencia para importaciones e integraciones.

---

# 68. Primera implementación recomendada

El primer incremento de base de datos deberá incluir únicamente:

```text
user_financial_profiles
financial_accounts
financial_categories
financial_transactions
financial_movements
```

Con eso podrán desarrollarse:

- Autenticación.
- Creación de cuentas.
- Categorías.
- Ingresos.
- Gastos.
- Transferencias.
- Compras con tarjeta.
- Pagos de tarjeta.
- Saldos.
- Dashboard mensual inicial.

Planning y Wealth deberán incorporarse después de estabilizar el núcleo de Money.

---

# 69. Impacto en el producto

Este diseño proporciona una base relacional capaz de preservar la historia financiera del usuario y soportar la evolución de **Mis Finanzas** desde el control mensual hasta la administración patrimonial.

La separación entre:

```text
Transaction
Movement
Account
```

garantiza que cada evento financiero sea trazable y que los saldos puedan reconstruirse.

La separación entre:

```text
Money
Planning
Wealth
```

permite distinguir:

- Lo que ocurrió con el dinero.
- Lo que el usuario planea.
- Lo que el usuario posee y debe.

El modelo prioriza consistencia, claridad y auditabilidad sobre optimizaciones prematuras.

Las implementaciones futuras deberán respetar que la base de datos protege la estructura, mientras que el dominio continúa siendo la fuente principal de las reglas financieras.
