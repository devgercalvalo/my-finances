# Mis Finanzas

# Feature Specification

## Goals

**Archivo:** `docs/03-features/goals.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Goals** permite al usuario definir objetivos financieros concretos (fondo de emergencia, viaje, compra, educación, retiro) y dar seguimiento a su avance mediante aportaciones respaldadas por transacciones reales.

Pertenece al contexto **Planning**.

---

# 2. Propósito funcional

Goals permitirá al usuario:

- Crear una meta con monto objetivo, fecha objetivo y prioridad.
- Registrar aportaciones vinculadas a una transacción real.
- Ver el porcentaje de avance y el tiempo restante.
- Pausar, reactivar, completar o cancelar una meta.
- Ver todas sus metas activas de un vistazo.

---

# 3. Alcance del MVP

- Metas de tipo general (`GENERAL`, `SAVINGS`, `PURCHASE`, `TRAVEL`, `EDUCATION`, `EMERGENCY_FUND`, `RETIREMENT`).
- Toda aportación debe vincularse a una transacción real registrada previamente en Money.
- El progreso se calcula siempre desde las aportaciones registradas; nunca se captura manualmente.
- Una meta no reserva ni bloquea dinero de ninguna cuenta: es un objetivo de seguimiento, no una cuenta de ahorro separada.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Metas compartidas o familiares.
- Aportaciones automáticas o recurrentes.
- Reglas de inversión asociadas a una meta.
- Simulaciones o escenarios ("¿qué pasaría si aporto $500 más al mes?").
- Metas dependientes entre sí.
- Vincular una meta a una cuenta de ahorro específica.

---

# 5. Concepto

Una meta responde a la pregunta:

> ¿Qué quiero lograr financieramente y qué tan cerca estoy?

Una meta **no almacena dinero**. El dinero sigue viviendo en las cuentas de Money; la meta únicamente agrega, con fines de seguimiento, un subconjunto de transacciones que el usuario decidió etiquetar como "aportación a esta meta".

---

# 6. Flujo de creación

```text
Usuario abre Metas
        │
        ▼
Nueva meta
        │
        ▼
Capturar nombre, monto objetivo, fecha objetivo, prioridad
        │
        ▼
Validar datos
        │
        ▼
Guardar meta con progreso en $0
```

---

# 7. Flujo de aportación

```text
Usuario abre una meta activa
        │
        ▼
Agregar aportación
        │
        ▼
Elegir una transacción existente (o registrar una nueva
transacción de tipo INCOME/ADJUSTMENT desde este mismo flujo)
        │
        ▼
Confirmar monto de la aportación (hasta el monto de la transacción)
        │
        ▼
Guardar aportación
        │
        ▼
Recalcular progreso de la meta
```

---

# 8. Información requerida

## Obligatoria

- Nombre.
- Monto objetivo (mayor a cero).
- Fecha objetivo.

## Opcional

- Descripción.
- Tipo de meta.
- Prioridad (por defecto `MEDIUM`).

---

# 9. Información mostrada

Cada meta deberá mostrar:

- Nombre.
- Monto objetivo.
- Monto acumulado (calculado).
- Porcentaje de avance (calculado).
- Tiempo restante hasta la fecha objetivo.
- Prioridad.
- Estado.

Ejemplo:

```text
Fondo de emergencia
$125,000 / $300,000
41% · Prioridad alta
```

---

# 10. Casos de uso

## Crear meta

Registra un nuevo objetivo financiero con monto y fecha objetivo.

## Editar meta

Permite modificar nombre, descripción, monto objetivo, fecha objetivo y prioridad. No permite modificar aportaciones ya registradas.

## Registrar aportación

Vincula una transacción real (o una porción de su monto) a una meta.

## Pausar meta

Detiene temporalmente el seguimiento activo sin perder historial.

## Reactivar meta

Vuelve a poner en seguimiento una meta pausada.

## Completar meta

Marca la meta como lograda. Puede ocurrir automáticamente cuando el acumulado alcanza el monto objetivo, o manualmente si el usuario la da por cumplida antes.

## Cancelar meta

Deja de formar parte de la planeación activa, conservando su historial.

## Consultar progreso

Calcula, en tiempo real, el monto acumulado y el porcentaje de avance.

---

# 11. Reglas de negocio

## RN-GOL-001

Toda meta pertenece a un usuario.

## RN-GOL-002

El monto objetivo debe ser mayor a cero.

## RN-GOL-003

Toda meta debe tener una fecha objetivo.

## RN-GOL-004

El monto acumulado y el porcentaje de avance siempre se calculan a partir de las aportaciones registradas; nunca se capturan manualmente.

## RN-GOL-005

Toda aportación debe estar respaldada por una transacción real y confirmada del usuario propietario de la meta.

## RN-GOL-006

El monto de una aportación no podrá superar el monto financiero disponible de la transacción que la respalda.

## RN-GOL-007

Una meta podrá permanecer activa aunque no tenga aportaciones registradas.

## RN-GOL-008

Una meta completada o cancelada conserva su historial de aportaciones; estas nunca se eliminan.

## RN-GOL-009

Una meta pausada no se muestra en los bloques activos del Dashboard, pero conserva su información y puede reactivarse.

## RN-GOL-010

El usuario únicamente podrá consultar y modificar sus propias metas y aportaciones.

---

# 12. Cálculos

## Progreso

```text
Monto acumulado = SUM(aportaciones de la meta)
Porcentaje de avance = Monto acumulado / Monto objetivo × 100
Disponible por alcanzar = Monto objetivo − Monto acumulado
```

## Tiempo restante

Calculado a partir de la fecha objetivo y la fecha actual, en la zona horaria del usuario.

Ninguno de estos valores se almacena como campo editable.

---

# 13. Validaciones

## Nombre

- Obligatorio, máximo 150 caracteres.

## Monto objetivo

- Obligatorio, mayor a cero.

## Fecha objetivo

- Obligatoria. Se recomienda advertir (sin bloquear) si es una fecha pasada.

## Prioridad

- Debe ser `LOW`, `MEDIUM`, `HIGH` o `CRITICAL`.

## Aportación

- Debe referenciar una transacción existente del mismo usuario.
- El monto debe ser mayor a cero.
- La moneda debe coincidir con la moneda de la meta durante el MVP.

---

# 14. Estados

```text
ACTIVE
PAUSED
COMPLETED
CANCELLED
```

Solo las metas `ACTIVE` participan en las alertas y recomendaciones automáticas del Dashboard.

---

# 15. Integración con Transactions

Una aportación siempre referencia una transacción confirmada existente. Goals no crea movimientos ni transacciones directamente; solo etiqueta una operación real como contribución hacia un objetivo.

---

# 16. Integración con Dashboard

El Dashboard muestra las metas activas y su porcentaje de avance, priorizando las de mayor prioridad o las más cercanas a su fecha objetivo.

---

# 17. Estados vacíos

## Sin metas

```text
Aún no tienes metas financieras.

Crea una para empezar a dar seguimiento a un objetivo, como un fondo de emergencia o un viaje.
```

## Meta sin aportaciones

```text
Todavía no has registrado aportaciones para esta meta.

Vincula una transacción para comenzar a ver tu avance.
```

---

# 18. Criterios de aceptación

## CA-GOL-001

El usuario puede crear una meta con monto y fecha objetivo.

## CA-GOL-002

El usuario puede vincular una transacción existente como aportación a una meta.

## CA-GOL-003

El progreso mostrado corresponde exactamente a la suma de las aportaciones registradas.

## CA-GOL-004

Una meta puede pausarse y reactivarse sin perder su historial.

## CA-GOL-005

Una meta que alcanza el 100% de su monto objetivo puede marcarse como completada.

## CA-GOL-006

Un usuario no puede consultar ni modificar metas de otro usuario.

## CA-GOL-007

Una aportación no puede superar el monto disponible de la transacción que la respalda.

---

# 19. Rendimiento

El cálculo de progreso deberá resolverse mediante una agregación eficiente sobre las aportaciones de la meta, sin recorrer transacciones no relacionadas.

---

# 20. Riesgos

## Aportaciones sin respaldo real

**Mitigación:** RN-GOL-005 exige vincular siempre una transacción confirmada; el dominio rechaza aportaciones "manuales" sin origen.

## Doble conteo entre varias metas

**Mitigación:** durante el MVP, una transacción podrá respaldar aportaciones a distintas metas únicamente si el usuario lo hace explícitamente y el monto acumulado de aportaciones no supera el monto de la transacción (RN-GOL-006).

## Confusión entre "meta" y "cuenta de ahorro"

**Mitigación:** la interfaz deberá dejar explícito que una meta es un objetivo de seguimiento, no un lugar donde vive el dinero.

---

# 21. Dependencias

Goals depende de:

- Authentication.
- Transactions (solo lectura, vía contratos públicos de Money).

Goals es utilizado por:

- Dashboard.

Goals no depende de Dashboard, Budgets ni Wealth.

---

# 22. Pruebas

## Unitarias

- Cálculo de monto acumulado y porcentaje de avance.
- Cálculo de tiempo restante.
- Rechazo de una aportación sin transacción real.
- Rechazo de una aportación que supera el monto disponible de la transacción.

## Integración

- Crear meta.
- Registrar aportación.
- Pausar y reactivar meta.
- Completar meta al alcanzar el 100%.
- Cancelar meta conservando historial.

## End-to-End

- Crear una meta y vincular una transacción como aportación.
- Ver el progreso actualizado en el Dashboard.
- Completar una meta y verificar que deja de aparecer entre las activas.

---

# 23. Decisiones funcionales

## GOL-001

Una meta no almacena dinero; es un objetivo de seguimiento.

## GOL-002

El progreso siempre se calcula a partir de aportaciones reales; nunca se captura manualmente.

## GOL-003

Toda aportación debe estar respaldada por una transacción confirmada existente.

## GOL-004

Las simulaciones y proyecciones quedan fuera del MVP y no modificarán el estado real de una meta cuando se incorporen.

---

# 24. Documentos relacionados

- `docs/01-domain/goals.md`
- `docs/01-domain/transactions.md`
- `docs/02-architecture/database.md`
- `docs/03-features/transactions.md`
- `docs/03-features/dashboard.md`
- `docs/04-api/goals.md`
- `docs/05-ui/goals.md`

---

# 25. Impacto en el producto

Goals conecta el registro cotidiano de transacciones con los objetivos de largo plazo del usuario, reforzando el principio de que el sistema no solo debe mostrar datos, sino ayudar a decidir y a mantenerse motivado hacia una meta concreta.
