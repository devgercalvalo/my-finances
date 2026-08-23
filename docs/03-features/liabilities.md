# Mis Finanzas

# Feature Specification

## Liabilities

**Archivo:** `docs/03-features/liabilities.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Liabilities** permite al usuario registrar sus obligaciones financieras (hipotecas, créditos automotrices, préstamos personales o familiares) y ver cómo afectan su patrimonio neto.

Pertenece al contexto **Wealth**. Junto con Assets y las cuentas de Money, permite calcular el **patrimonio neto**, uno de los indicadores centrales del Dashboard.

---

# 2. Propósito funcional

Liabilities permitirá al usuario:

- Registrar un pasivo con su saldo pendiente.
- Actualizar el saldo pendiente conservando el historial.
- Asociar opcionalmente un pasivo a un activo (por ejemplo, hipoteca ↔ casa).
- Marcar un pasivo como liquidado.
- Ver cómo cada pasivo reduce su patrimonio neto.

---

# 3. Alcance del MVP

- Tipos: `MORTGAGE`, `AUTO_LOAN`, `PERSONAL_LOAN`, `BUSINESS_LOAN`, `FAMILY_LOAN`, `OTHER`.
- Captura y actualización manual del saldo pendiente.
- Historial de saldo (`liability_balance_history`) con fecha, saldo y fuente (`MANUAL`, `PAYMENT`, `IMPORT`, `ADJUSTMENT`).
- Relación opcional con un activo.
- Cálculo del patrimonio neto del usuario.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Cronograma de pagos o tabla de amortización.
- Tasa de interés y proyección de intereses.
- Pagos extraordinarios o simulaciones de liquidación anticipada.
- Refinanciamientos.
- Múltiples deudores sobre un mismo pasivo.
- Actualización automática del saldo a partir de pagos registrados en Money (durante el MVP, la actualización del saldo del pasivo es manual; ver sección 12).

---

# 5. Concepto

Un pasivo responde a la pregunta:

> ¿Cuánto debo, más allá de mis tarjetas de crédito?

**Importante:** las tarjetas de crédito **no** se registran aquí. Su deuda ya vive en Money como el saldo negativo de una cuenta `CREDIT_CARD` (ADR-001). Duplicarlas como pasivo produciría un patrimonio incorrecto.

---

# 6. Flujo de creación

```text
Usuario abre Patrimonio → Deudas
        │
        ▼
Nuevo pasivo
        │
        ▼
Capturar nombre, tipo, saldo pendiente, moneda,
fecha de contratación (opcional), activo relacionado (opcional)
        │
        ▼
Validar datos
        │
        ▼
Guardar pasivo + primer registro de saldo
```

---

# 7. Flujo de actualización de saldo

```text
Usuario abre un pasivo existente
        │
        ▼
Actualizar saldo pendiente
        │
        ▼
Capturar fecha, nuevo saldo, fuente, notas (opcional)
        │
        ▼
Guardar registro de saldo
        │
        ▼
Si el saldo llega a cero, ofrecer marcar el pasivo como liquidado
```

---

# 8. Información requerida

## Obligatoria

- Nombre.
- Tipo.
- Moneda.
- Saldo pendiente actual (crea el primer registro de historial).

## Opcional

- Descripción.
- Monto original.
- Fecha de contratación.
- Fecha estimada de liquidación.
- Activo relacionado.

---

# 9. Información mostrada

Cada pasivo deberá mostrar:

- Nombre.
- Tipo.
- Saldo pendiente (último registro).
- Porcentaje liquidado, cuando exista monto original.
- Fecha estimada de liquidación, si se capturó.
- Activo relacionado, si existe.
- Estado.

Ejemplo:

```text
Hipoteca — Casa Familiar
$1,850,000 pendientes
```

```text
Crédito automotriz — Mazda CX-5
$185,000 pendientes
```

---

# 10. Casos de uso

## Registrar pasivo

Crea un pasivo junto con su saldo inicial.

## Editar pasivo

Permite modificar nombre, descripción, tipo y fecha estimada de liquidación. No modifica el historial de saldos.

## Actualizar saldo pendiente

Agrega un nuevo registro de saldo, sin sobrescribir los anteriores.

## Asociar activo

Vincula el pasivo con un activo existente del mismo usuario.

## Liquidar pasivo

Cambia el estado a `PAID` cuando el saldo pendiente llega a cero.

## Cancelar pasivo

Cambia el estado a `CANCELLED` cuando el pasivo deja de ser vigente por una razón distinta a su liquidación completa (por ejemplo, un registro capturado por error), conservando su historial.

---

# 11. Reglas de negocio

## RN-LIA-001

Todo pasivo pertenece a un usuario y tiene un tipo y una moneda definidos.

## RN-LIA-002

El saldo pendiente vigente de un pasivo es siempre su registro de saldo más reciente por fecha.

## RN-LIA-003

El saldo pendiente nunca podrá ser negativo.

## RN-LIA-004

El historial de saldo nunca se edita ni se elimina; una corrección se registra como un nuevo registro de saldo.

## RN-LIA-005

Cuando el saldo pendiente llega a cero, el pasivo podrá cambiar a estado `PAID`.

## RN-LIA-006

Las tarjetas de crédito nunca se registran como pasivos independientes; su deuda se obtiene desde las cuentas `CREDIT_CARD` de Money.

## RN-LIA-007

Un pasivo podrá asociarse opcionalmente a un activo; la relación no modifica automáticamente el valor de ninguno de los dos.

## RN-LIA-008

Un pasivo liquidado o cancelado conserva su historial completo.

## RN-LIA-009

El usuario únicamente podrá consultar y modificar sus propios pasivos.

---

# 12. Relación con pagos registrados en Money

Durante el MVP, **no existe actualización automática** del saldo de un pasivo a partir de un pago registrado en Money: el usuario deberá actualizar manualmente el saldo pendiente de su hipoteca o préstamo después de pagarlo (por ejemplo, una vez al mes).

Esto es una decisión explícita para el MVP, distinta del caso de las tarjetas de crédito (que sí se recalculan automáticamente porque **son** cuentas de Money). Automatizar esta actualización a partir de transacciones específicas queda documentado como mejora futura y no se implementará sin una decisión explícita adicional.

---

# 13. Validaciones

## Nombre

- Obligatorio, máximo 150 caracteres.

## Tipo

- Debe pertenecer al catálogo permitido.

## Moneda

- Código ISO 4217.

## Saldo pendiente

- Mayor o igual a cero.

## Activo relacionado

- Cuando se proporciona, debe pertenecer al mismo usuario.

---

# 14. Estados

```text
ACTIVE
PAID
CANCELLED
```

Solo los pasivos `ACTIVE` participan en el cálculo vigente del patrimonio.

---

# 15. Cálculo del patrimonio neto

El patrimonio neto es un valor derivado, calculado a partir de tres fuentes:

```text
Net Worth =
  Saldos líquidos de cuentas de Money (bancarias, efectivo, wallets, ahorro, inversión)
+ Valor vigente de los activos ACTIVE (Assets)
- Deuda de tarjetas de crédito (saldo negativo de cuentas CREDIT_CARD en Money)
- Saldo pendiente de los pasivos ACTIVE (Liabilities)
```

Reglas de consolidación:

- Una cuenta de Money nunca se registra también como activo manual.
- Una tarjeta de crédito nunca se registra también como pasivo.
- Una inversión no se contabiliza dos veces (ni como cuenta de inversión y activo simultáneamente, salvo que sea deliberadamente una posición no representada por ninguna cuenta).

Este cálculo se documenta aquí porque conecta directamente Assets, Liabilities y Money; su implementación técnica podrá vivir en el módulo `wealth/net-worth` según `docs/02-architecture/folder-structure.md`.

---

# 16. Integración con Assets

Un pasivo puede asociarse opcionalmente a un activo mediante la relación `asset_liabilities` (por ejemplo, casa ↔ hipoteca). Esta asociación es informativa: no suma ni resta valores entre ambos registros.

---

# 17. Integración con Money

Liabilities no depende de Money para sus propios datos (saldo de hipotecas, préstamos), pero el cálculo del patrimonio neto sí combina la deuda de tarjetas de crédito obtenida desde Money con el saldo pendiente de los pasivos de Wealth.

---

# 18. Integración con Dashboard

El Dashboard muestra la deuda total (tarjetas + pasivos) y el patrimonio neto consolidado, sin necesidad de que el usuario entienda que provienen de dos contextos distintos.

---

# 19. Estados vacíos

## Sin pasivos

```text
Aún no has registrado deudas.

Agrega tus créditos o préstamos para ver tu patrimonio neto completo.
```

---

# 20. Criterios de aceptación

## CA-LIA-001

El usuario puede registrar un pasivo con su saldo pendiente inicial.

## CA-LIA-002

El usuario puede actualizar el saldo pendiente sin perder los registros anteriores.

## CA-LIA-003

El saldo pendiente vigente corresponde al registro de saldo más reciente.

## CA-LIA-004

Un pasivo cuyo saldo llega a cero puede marcarse como liquidado.

## CA-LIA-005

Las tarjetas de crédito nunca aparecen en el listado de pasivos; su deuda se ve reflejada únicamente a través de Accounts y del patrimonio neto consolidado.

## CA-LIA-006

Un usuario no puede consultar ni modificar pasivos de otro usuario.

## CA-LIA-007

El patrimonio neto mostrado en el Dashboard combina correctamente cuentas líquidas, activos, deuda de tarjeta y pasivos sin duplicar ningún concepto.

---

# 21. Rendimiento

La consulta del saldo vigente de todos los pasivos de un usuario deberá resolverse eficientemente (solo el registro más reciente por pasivo), dado su uso frecuente desde el Dashboard.

---

# 22. Riesgos

## Duplicación de tarjetas de crédito como pasivo

**Mitigación:** RN-LIA-006 y ausencia deliberada de un flujo para "crear pasivo tipo tarjeta de crédito" en la interfaz.

## Saldo desactualizado por falta de actualización manual

**Mitigación:** mostrar la fecha del último registro de saldo de forma visible; considerar recordatorios en una fase posterior (`docs/03-features/notifications.md`).

## Doble conteo entre activo y pasivo relacionados

**Mitigación:** RN-LIA-007 deja explícito que la relación activo-pasivo es puramente informativa.

---

# 23. Dependencias

Liabilities depende de:

- Authentication.
- Assets (relación opcional).

Liabilities es utilizado por:

- Dashboard (patrimonio y deuda).

El cálculo de patrimonio neto también depende de Money (saldos líquidos y deuda de tarjeta), pero Liabilities en sí no depende de Money.

---

# 24. Pruebas

## Unitarias

- El saldo vigente corresponde al registro de saldo más reciente.
- Un nuevo registro de saldo no sobrescribe los anteriores.
- El saldo pendiente nunca es negativo.
- El cálculo de patrimonio neto no duplica tarjetas de crédito como pasivo.

## Integración

- Registrar pasivo con saldo inicial.
- Actualizar saldo pendiente y verificar el historial.
- Liquidar un pasivo al llegar a saldo cero.
- Asociar y desasociar un activo relacionado.

## End-to-End

- Registrar un pasivo y verificar que el patrimonio neto del Dashboard disminuye en consecuencia.
- Actualizar el saldo pendiente y verificar que el patrimonio se recalcula.
- Confirmar que una tarjeta de crédito nunca aparece en el listado de pasivos.

---

# 25. Decisiones funcionales

## LIA-001

El saldo de un pasivo siempre se deriva de su historial; nunca se sobrescribe.

## LIA-002

Las tarjetas de crédito nunca se duplican como pasivos; su deuda proviene exclusivamente de Money.

## LIA-003

Durante el MVP, la actualización del saldo de un pasivo es manual; no se deriva automáticamente de pagos registrados en Money.

## LIA-004

El patrimonio neto es un valor derivado que combina Money, Assets y Liabilities sin duplicar información.

---

# 26. Documentos relacionados

- `docs/01-domain/liabilities.md`
- `docs/01-domain/assets.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/02-architecture/database.md`
- `docs/03-features/assets.md`
- `docs/03-features/accounts.md`
- `docs/03-features/dashboard.md`
- `docs/04-api/liabilities.md`
- `docs/05-ui/liabilities.md`

---

# 27. Impacto en el producto

Liabilities cierra el cálculo del patrimonio neto junto con Assets y Money, permitiendo que Mis Finanzas muestre una fotografía patrimonial honesta: no solo cuánto tiene el usuario, sino también cuánto debe, evitando maquillar la realidad financiera tal como exige el principio de honestidad financiera del producto.
