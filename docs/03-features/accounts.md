# Mis Finanzas

# Feature Specification

## Accounts

**Archivo:** `docs/03-features/accounts.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 11 de julio de 2026

---

# 1. Objetivo

La funcionalidad **Accounts** permite al usuario registrar y administrar todos los lugares donde guarda, recibe, invierte o debe dinero.

Las cuentas representan la base del sistema financiero de Mis Finanzas. Ninguna transacción podrá existir sin estar asociada al menos a una cuenta.

---

# 2. Propósito funcional

Accounts permitirá al usuario:

- Registrar nuevas cuentas.
- Consultar todas sus cuentas.
- Editar información de una cuenta.
- Archivar cuentas.
- Consultar el saldo actual de cada cuenta.
- Visualizar información resumida.
- Organizar sus finanzas por origen del dinero.
- Utilizar las cuentas en transacciones, presupuestos y reportes.

---

# 3. Alcance del MVP

La primera versión permitirá administrar cuentas de forma manual.

Se soportarán los siguientes tipos:

```text id="aq8z9v"
BANK_ACCOUNT
CASH
DIGITAL_WALLET
SAVINGS_ACCOUNT
INVESTMENT_ACCOUNT
CREDIT_CARD
```

Cada cuenta tendrá:

- Nombre.
- Tipo.
- Moneda.
- Institución financiera (opcional).
- Descripción (opcional).
- Estado.
- Fecha de apertura (opcional).

El saldo siempre será calculado a partir de los movimientos confirmados.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Sincronización bancaria.
- Actualización automática de saldos.
- Descarga de estados de cuenta.
- Múltiples titulares.
- Compartir cuentas.
- Cuentas empresariales.
- Cuentas en distintas monedas con conversión automática.
- Conciliación bancaria.
- Productos de inversión avanzados.

---

# 5. Concepto de cuenta

Una cuenta representa un contenedor financiero.

Ejemplos:

```text id="6bn1s8"
BBVA Nómina
```

```text id="i0x36h"
Nu Ahorro
```

```text id="ny9pzc"
HSBC 2Now
```

```text id="q71djk"
Efectivo
```

Una cuenta no representa una transacción ni un activo patrimonial.

Representa únicamente el lugar donde se encuentra el dinero o la deuda.

---

# 6. Tipos de cuenta

## BANK_ACCOUNT

Cuenta bancaria tradicional.

Ejemplos:

- BBVA
- Banorte
- Santander
- HSBC

---

## CASH

Dinero en efectivo.

Ejemplo:

```text id="txslsq"
Cartera
```

---

## DIGITAL_WALLET

Billeteras digitales.

Ejemplos:

- Mercado Pago
- PayPal
- Apple Cash

---

## SAVINGS_ACCOUNT

Cuenta destinada al ahorro.

---

## INVESTMENT_ACCOUNT

Cuenta donde se administran inversiones.

El detalle patrimonial pertenecerá al contexto Wealth.

---

## CREDIT_CARD

Tarjeta de crédito.

Su saldo podrá ser negativo.

La deuda se calcula mediante el saldo confirmado.

Puede guardar **día de corte** y **día límite de pago** (días fijos del mes) para recibir recordatorios push — ver `docs/03-features/credit-card-reminders.md`. Son los únicos datos exclusivos de tarjetas y viven en la propia cuenta, no en una tabla aparte (ADR-001).

---

# 7. Flujo de creación

```text id="3gv3iw"
Usuario abre Cuentas
        │
        ▼
Nueva cuenta
        │
        ▼
Capturar información
        │
        ▼
Validar datos
        │
        ▼
Guardar cuenta
        │
        ▼
Mostrar listado
```

---

# 8. Información requerida

## Obligatoria

- Nombre.
- Tipo.
- Moneda.

## Opcional

- Institución.
- Descripción.
- Fecha de apertura.

---

# 9. Información mostrada

Cada cuenta deberá mostrar:

- Nombre.
- Tipo.
- Institución.
- Saldo.
- Moneda.
- Estado.

Ejemplo:

```text id="9l7m1l"
BBVA Nómina

Saldo

$25,480 MXN
```

---

# 10. Casos de uso

## Crear cuenta

Permite registrar una nueva cuenta.

### Resultado esperado

La cuenta queda disponible para registrar movimientos.

---

## Consultar cuentas

Permite obtener todas las cuentas activas del usuario.

---

## Consultar detalle

Permite visualizar toda la información de una cuenta.

---

## Actualizar cuenta

Permite modificar:

- Nombre.
- Institución.
- Descripción.
- Fecha de apertura.

No deberá permitir modificar el propietario.

---

## Archivar cuenta

Permite dejar de utilizar una cuenta.

Una cuenta archivada:

- No acepta nuevas transacciones.
- Continúa apareciendo en el historial cuando corresponda.
- Conserva todos sus movimientos.

No deberá eliminarse físicamente.

---

# 11. Reglas de negocio

## RN-ACC-001

Toda cuenta pertenece exactamente a un usuario.

---

## RN-ACC-002

Toda cuenta posee una única moneda.

---

## RN-ACC-003

El saldo nunca se almacena manualmente.

Siempre se calcula mediante los movimientos confirmados.

---

## RN-ACC-004

Una cuenta archivada no puede recibir nuevos movimientos.

---

## RN-ACC-005

Las cuentas con historial financiero no podrán eliminarse físicamente.

---

## RN-ACC-006

Las tarjetas de crédito son cuentas de tipo:

```text id="e7jjb4"
CREDIT_CARD
```

No existirán tablas independientes para tarjetas.

---

## RN-ACC-007

El saldo negativo de una tarjeta representa deuda.

---

## RN-ACC-008

El usuario únicamente podrá consultar sus propias cuentas.

---

## RN-ACC-009

Toda transacción deberá utilizar cuentas activas.

---

## RN-ACC-010

La moneda del movimiento deberá coincidir con la moneda de la cuenta durante el MVP.

---

# 12. Validaciones

## Nombre

- Obligatorio.
- Máximo 150 caracteres.
- Se eliminan espacios al inicio y al final.

---

## Tipo

Debe pertenecer al catálogo permitido.

---

## Moneda

Debe utilizar un código ISO 4217.

Ejemplo:

```text id="u3civh"
MXN
USD
EUR
```

---

## Institución

Opcional.

Máximo 150 caracteres.

---

## Fecha de apertura

No podrá ser futura.

---

# 13. Cálculo del saldo

El saldo será calculado mediante:

```text id="ov0eae"
SUM(movimientos confirmados)
```

Ejemplo:

```text id="zuwqnd"
Ingreso

+20,000

Supermercado

-2,000

Gasolina

-1,000

Saldo

17,000
```

No existirá un campo editable llamado:

```text id="mmdr4j"
balance
```

---

# 14. Estados

Las cuentas podrán encontrarse en:

```text id="nqlykt"
ACTIVE
INACTIVE
ARCHIVED
```

Solo las cuentas activas podrán recibir nuevas operaciones.

---

# 15. Ordenamiento

Por defecto el listado mostrará:

1. Cuentas activas.
2. Alfabéticamente.

Posteriormente podrán agregarse opciones de ordenamiento por saldo o tipo.

---

# 16. Filtros

El MVP permitirá filtrar por:

- Estado.
- Tipo.
- Texto.

---

# 17. Búsqueda

La búsqueda considerará:

- Nombre.
- Institución.

---

# 18. Integración con Transactions

Las cuentas serán utilizadas por:

- Ingresos.
- Gastos.
- Transferencias.
- Pagos de tarjeta.
- Ajustes.
- Reversas.

Toda transacción deberá referenciar cuentas válidas.

---

# 19. Integración con Dashboard

El Dashboard mostrará:

- Saldo.
- Tipo.
- Estado.
- Resumen de cada cuenta.

---

# 20. Integración con Wealth

Las cuentas de inversión podrán participar en el cálculo patrimonial.

Sin embargo, Wealth continuará siendo propietario de los activos.

No deberá duplicarse información.

---

# 21. Estados vacíos

## Sin cuentas

Mostrar un mensaje similar a:

```text id="d0tpwb"
Aún no tienes cuentas.

Comienza agregando la primera para registrar tus movimientos.
```

---

# 22. Criterios de aceptación

## CA-ACC-001

El usuario puede crear una cuenta.

---

## CA-ACC-002

El usuario puede consultar sus cuentas.

---

## CA-ACC-003

El usuario puede actualizar una cuenta.

---

## CA-ACC-004

El usuario puede archivar una cuenta.

---

## CA-ACC-005

Una cuenta archivada no acepta nuevas transacciones.

---

## CA-ACC-006

El saldo mostrado corresponde a la suma de movimientos confirmados.

---

## CA-ACC-007

Una tarjeta de crédito puede mostrar saldo negativo.

---

## CA-ACC-008

Un usuario no puede consultar cuentas de otro usuario.

---

# 23. Rendimiento

El listado deberá cargar rápidamente.

Las consultas de saldo deberán optimizarse utilizando agregaciones o vistas cuando sea necesario.

---

# 24. Riesgos

## Eliminación accidental

Puede provocar pérdida de trazabilidad.

**Mitigación**

Utilizar archivado.

---

## Saldos inconsistentes

**Mitigación**

Calcular siempre desde movimientos.

---

## Duplicidad de cuentas

Puede ocurrir si el usuario registra la misma cuenta varias veces.

Durante el MVP no se impedirá, aunque posteriormente podrán agregarse sugerencias.

---

# 25. Dependencias

Accounts depende de:

- Authentication.
- Money.
- Transactions.

No depende de Dashboard.

---

# 26. Pruebas

## Unitarias

- Validación de datos.
- Validación del tipo.
- Validación de moneda.
- Validación de fecha.

## Integración

- Crear cuenta.
- Actualizar cuenta.
- Archivar cuenta.
- Consultar saldo.
- Consultar listado.

## End-to-End

- Registrar cuenta.
- Visualizar Dashboard.
- Registrar movimiento.
- Validar cambio de saldo.

---

# 27. Decisiones funcionales

## ACC-001

Las cuentas representan contenedores financieros.

## ACC-002

El saldo siempre será derivado.

## ACC-003

Las tarjetas de crédito serán cuentas.

## ACC-004

No se permitirá eliminar cuentas con historial.

## ACC-005

Una cuenta archivada conservará todos sus movimientos.

---

# 28. Documentos relacionados

- `docs/01-domain/accounts.md`
- `docs/01-domain/transactions.md`
- `docs/02-architecture/database.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/04-api/accounts.md`
- `docs/05-ui/accounts.md`

---

# 29. Impacto en el producto

Accounts constituye el punto de partida del contexto **Money**.

Todas las operaciones financieras dependerán de la existencia de cuentas correctamente definidas. Un diseño consistente de esta funcionalidad garantiza que los saldos puedan reconstruirse en cualquier momento, mantiene la trazabilidad de los movimientos y simplifica la evolución futura del sistema, incluyendo sincronización bancaria, inversiones y manejo patrimonial.
