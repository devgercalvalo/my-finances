# Mis Finanzas

# Feature Specification

## Budgets

**Archivo:** `docs/03-features/budgets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Budgets** permite al usuario planear cuánto quiere gastar en determinadas categorías durante el mes y ver, en cualquier momento, qué tanto de ese plan ha consumido.

Pertenece al contexto **Planning** y consume información de **Money** sin modificarla.

---

# 2. Propósito funcional

Budgets permitirá al usuario:

- Crear un presupuesto mensual asociado a una o varias categorías de gasto.
- Consultar cuánto ha gastado contra lo presupuestado.
- Ver cuánto le queda disponible.
- Recibir una advertencia cuando se acerque al límite.
- Ver claramente cuándo excedió un presupuesto.
- Desactivar presupuestos que ya no utiliza.
- Reutilizar un presupuesto en el mes siguiente.

---

# 3. Alcance del MVP

- Presupuestos de periodicidad **mensual** únicamente.
- Un presupuesto puede asociarse a una o varias categorías de tipo `EXPENSE` (incluyendo subcategorías).
- El consumo se calcula siempre desde transacciones `EXPENSE` confirmadas del periodo — nunca se captura manualmente.
- Alerta simple al superar un porcentaje configurable (por defecto 80%).

---

# 4. Fuera de alcance

No forman parte del MVP:

- Periodos semanales, quincenales, trimestrales o anuales.
- Presupuestos por cuenta.
- Presupuestos compartidos o familiares.
- Presupuestos sugeridos mediante IA.
- Proyección de cierre de mes.
- Plantillas o duplicado automático mes a mes (el usuario podrá crear uno nuevo manualmente).
- Notificaciones push o por correo (ver `docs/03-features/notifications.md`).

---

# 5. Concepto

Un presupuesto responde a la pregunta:

> ¿Cuánto quiero gastar este mes en esta categoría, y cuánto llevo?

No mueve dinero, no crea transacciones y no bloquea el registro de un gasto que lo exceda: **informa**, no impide.

---

# 6. Flujo de creación

```text
Usuario abre Presupuestos
        │
        ▼
Nuevo presupuesto
        │
        ▼
Elegir nombre, categorías (EXPENSE), monto y mes
        │
        ▼
Validar datos
        │
        ▼
Guardar presupuesto
        │
        ▼
Mostrar tarjeta con consumo en $0 (o el consumo ya existente del periodo, si aplica)
```

---

# 7. Información requerida

## Obligatoria

- Nombre.
- Al menos una categoría de tipo `EXPENSE`.
- Periodo (mes y año).
- Monto presupuestado.

## Opcional

- Porcentaje de alerta (por defecto 80%).

---

# 8. Información mostrada

Cada presupuesto deberá mostrar:

- Nombre.
- Categoría(s) asociadas.
- Monto presupuestado.
- Gasto acumulado (calculado).
- Disponible (calculado).
- Porcentaje consumido.
- Estado visual: normal / cerca del límite / excedido.

Ejemplo:

```text
Alimentación
$5,750 / $8,000
72%
```

```text
Entretenimiento
$3,850 / $3,000
128% · Excedido
```

---

# 9. Casos de uso

## Crear presupuesto

Registra un nuevo presupuesto para un periodo mensual.

## Editar presupuesto

Permite modificar nombre, monto, categorías o porcentaje de alerta. No modifica transacciones históricas.

## Desactivar presupuesto

Deja de monitorear nuevas transacciones; el historial permanece disponible.

## Consultar consumo

Calcula, en tiempo real, el gasto acumulado del periodo vigente.

## Duplicar presupuesto

Crea un nuevo presupuesto para el mes siguiente copiando nombre, categorías y monto del actual.

---

# 10. Reglas de negocio

## RN-BUD-001

Todo presupuesto pertenece a un usuario y a un periodo mensual concreto.

## RN-BUD-002

Un presupuesto debe estar asociado al menos a una categoría de tipo `EXPENSE` antes de poder activarse.

## RN-BUD-003

Un presupuesto únicamente monitorea transacciones `EXPENSE` en estado `CONFIRMED`.

## RN-BUD-004

Los ingresos, transferencias y pagos de tarjeta nunca consumen un presupuesto.

## RN-BUD-005

El gasto acumulado y el monto disponible siempre se calculan; nunca se capturan manualmente.

## RN-BUD-006

Una transacción `EXPENSE` revertida deja de contarse como consumo vigente del presupuesto.

## RN-BUD-007

Editar el monto o las categorías de un presupuesto no altera transacciones pasadas ni el consumo ya calculado de otros periodos.

## RN-BUD-008

Un presupuesto podrá existir aunque no tenga transacciones registradas en su periodo.

## RN-BUD-009

El usuario únicamente podrá consultar y modificar sus propios presupuestos.

---

# 11. Cálculo de consumo

```text
Gasto acumulado =
SUM(transacciones EXPENSE confirmadas
    cuya categoría pertenece al presupuesto
    y cuya fecha de operación cae dentro del periodo)

Disponible = Monto presupuestado − Gasto acumulado
Porcentaje = Gasto acumulado / Monto presupuestado × 100
```

Ninguno de estos tres valores se almacena como campo editable.

---

# 12. Validaciones

## Nombre

- Obligatorio, máximo 150 caracteres.

## Categorías

- Al menos una.
- Todas deben ser de tipo `EXPENSE` y pertenecer al usuario.

## Monto

- Obligatorio, mayor a cero.

## Periodo

- `period_start` y `period_end` deben cubrir exactamente un mes calendario durante el MVP.

## Porcentaje de alerta

- Entre 1 y 100.

---

# 13. Estados

```text
ACTIVE
INACTIVE
COMPLETED
```

Solo los presupuestos `ACTIVE` se muestran en el Dashboard y calculan alertas.

---

# 14. Alertas

## Consumo mayor al porcentaje configurado

Se resalta visualmente el presupuesto (por ejemplo, cambiando su color de estado).

## Presupuesto excedido

Se muestra explícitamente "Excedido" junto con el monto sobregirado.

## Presupuesto sin movimientos

Podrá señalarse informativamente cerca del cierre del periodo, sin bloquear ninguna acción.

Durante el MVP estas alertas son visuales dentro del Dashboard y la pantalla de Presupuestos; no generan notificaciones push ni correos (ver `docs/03-features/notifications.md`, fuera de alcance inicial).

---

# 15. Integración con Categories

Un presupuesto referencia una o varias categorías de tipo `EXPENSE`. Si el usuario desactiva una categoría utilizada por un presupuesto activo, el presupuesto conserva la referencia histórica pero deja de acumular nuevo consumo proveniente de esa categoría en transacciones futuras (porque la categoría inactiva ya no podrá asignarse a transacciones nuevas).

---

# 16. Integración con Transactions

Budgets consulta transacciones `EXPENSE` confirmadas mediante los contratos públicos de Money. Budgets nunca escribe, modifica ni crea transacciones.

---

# 17. Integración con Dashboard

El Dashboard muestra el estado de los presupuestos activos del mes actual, priorizando los que estén más cerca de su límite o ya excedidos.

---

# 18. Estados vacíos

## Sin presupuestos

```text
Aún no tienes presupuestos.

Crea uno para dar seguimiento a tus categorías de gasto más importantes.
```

---

# 19. Criterios de aceptación

## CA-BUD-001

El usuario puede crear un presupuesto mensual asociado a una o varias categorías de gasto.

## CA-BUD-002

El consumo mostrado corresponde exactamente a la suma de transacciones `EXPENSE` confirmadas del periodo y las categorías asociadas.

## CA-BUD-003

Los ingresos, transferencias y pagos de tarjeta nunca incrementan el consumo de un presupuesto.

## CA-BUD-004

Un presupuesto que supera el porcentaje de alerta se resalta visualmente.

## CA-BUD-005

Un presupuesto que supera el 100% se marca como excedido.

## CA-BUD-006

El usuario puede desactivar un presupuesto sin perder su historial de consumo.

## CA-BUD-007

Un usuario no puede consultar ni modificar presupuestos de otro usuario.

---

# 20. Rendimiento

El cálculo de consumo deberá resolverse mediante una agregación eficiente sobre transacciones confirmadas del periodo, sin recorrer todo el historial financiero del usuario.

---

# 21. Riesgos

## Presupuestos huérfanos tras desactivar una categoría

**Mitigación:** el presupuesto conserva su configuración histórica; la interfaz podrá advertir que una de sus categorías está inactiva.

## Confusión entre "presupuesto excedido" y "gasto bloqueado"

**Mitigación:** dejar explícito en la interfaz que un presupuesto informa, nunca bloquea el registro de una transacción.

---

# 22. Dependencias

Budgets depende de:

- Authentication.
- Categories.
- Transactions (solo lectura, vía contratos públicos de Money).

Budgets es utilizado por:

- Dashboard.

Budgets no depende de Dashboard, Goals ni Wealth.

---

# 23. Pruebas

## Unitarias

- Cálculo de gasto acumulado, disponible y porcentaje.
- Un ingreso no afecta el consumo.
- Una transferencia no afecta el consumo.
- Un pago de tarjeta no afecta el consumo.
- Un gasto revertido deja de contar como consumo.

## Integración

- Crear presupuesto.
- Editar presupuesto sin alterar consumo histórico.
- Desactivar presupuesto.
- Consultar consumo con transacciones de distintas categorías.

## End-to-End

- Crear un presupuesto y registrar un gasto que lo alimente.
- Superar el porcentaje de alerta y verificar el resaltado visual.
- Exceder el presupuesto y verificar el estado "Excedido".

---

# 24. Decisiones funcionales

## BUD-001

El MVP soporta únicamente presupuestos mensuales.

## BUD-002

El consumo siempre se calcula; nunca se captura manualmente.

## BUD-003

Un presupuesto informa; nunca bloquea el registro de una transacción.

## BUD-004

Transferencias y pagos de tarjeta nunca consumen presupuesto.

---

# 25. Documentos relacionados

- `docs/01-domain/budgets.md`
- `docs/01-domain/categories.md`
- `docs/01-domain/transactions.md`
- `docs/02-architecture/database.md`
- `docs/03-features/categories.md`
- `docs/03-features/transactions.md`
- `docs/03-features/dashboard.md`
- `docs/04-api/budgets.md`
- `docs/05-ui/budgets.md`

---

# 26. Impacto en el producto

Budgets convierte el registro pasivo de gastos en un mecanismo activo de control: el usuario deja de simplemente ver lo que gastó y empieza a compararlo contra lo que había planeado, sin que el sistema le exija disciplina contable adicional.
