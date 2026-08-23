# Mis Finanzas

# Feature Specification

## Categories

**Archivo:** `docs/03-features/categories.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Categories** permite al usuario clasificar sus ingresos y gastos para comprender en qué se utiliza su dinero.

Las categorías no mueven dinero ni afectan saldos. Su propósito es dar contexto a las transacciones para que el Dashboard, los presupuestos y los reportes puedan organizar la información financiera de forma comprensible.

---

# 2. Propósito funcional

Categories permitirá al usuario:

- Crear categorías de ingreso y de gasto.
- Organizar categorías en una estructura jerárquica (categoría y subcategoría).
- Editar el nombre, ícono, color y orden de una categoría.
- Desactivar categorías que ya no utiliza.
- Consultar el árbol completo de categorías.
- Asignar una categoría a cada transacción.
- Ver cuáles categorías concentran más gasto.
- Utilizar categorías como base de presupuestos.

---

# 3. Alcance del MVP

La primera versión permitirá administrar categorías de forma manual, con hasta dos niveles de profundidad (categoría y subcategoría).

Cada categoría tendrá:

- Nombre.
- Tipo (`INCOME` o `EXPENSE`).
- Categoría padre (opcional).
- Ícono (opcional).
- Color (opcional).
- Orden de visualización.
- Estado.

El sistema incluirá un conjunto de categorías predeterminadas al crear el perfil financiero inicial, que el usuario podrá editar, desactivar o complementar.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Reglas automáticas de clasificación.
- Categorías sugeridas mediante IA.
- Categorías compartidas entre usuarios.
- Etiquetas múltiples por transacción.
- Alias o sinónimos de categoría.
- Iconografía personalizada subida por el usuario.
- Importación de catálogos externos de categorías.
- Más de dos niveles de jerarquía.
- División de una transacción entre varias categorías.

---

# 5. Concepto de categoría

Una categoría es una clasificación que responde a la pregunta:

> ¿En qué se originó este ingreso o en qué se utilizó este gasto?

Ejemplo de jerarquía:

```text
Expense
└── Alimentación
    ├── Supermercado
    ├── Restaurantes
    └── Café
```

Una categoría no representa una cuenta, ni un presupuesto, ni una meta. Únicamente clasifica transacciones.

---

# 6. Tipos de categoría

## INCOME

Clasifica transacciones que incrementan el dinero disponible.

Ejemplos:

- Nómina
- Honorarios
- Dividendos
- Reembolsos

## EXPENSE

Clasifica transacciones que representan consumo de recursos.

Ejemplos:

- Alimentación
- Transporte
- Vivienda
- Entretenimiento

Una transacción de tipo `TRANSFER` o `CREDIT_CARD_PAYMENT` no deberá utilizar categorías de gasto.

---

# 7. Categorías predeterminadas

Al inicializar el perfil financiero, el sistema podrá crear un catálogo base para que el usuario no comience desde cero.

Ejemplo de catálogo inicial de gasto:

```text
Alimentación
Transporte
Vivienda
Salud
Entretenimiento
Servicios
Educación
Compras
Otros
```

Ejemplo de catálogo inicial de ingreso:

```text
Nómina
Honorarios
Otros ingresos
```

El usuario podrá editar, desactivar o ampliar este catálogo libremente. Estas categorías no serán de solo lectura ni pertenecerán a un catálogo "del sistema" bloqueado.

---

# 8. Flujo de creación

```text
Usuario abre Categorías
        │
        ▼
Nueva categoría
        │
        ▼
Capturar nombre, tipo y categoría padre (opcional)
        │
        ▼
Validar datos
        │
        ▼
Guardar categoría
        │
        ▼
Mostrar árbol actualizado
```

---

# 9. Información requerida

## Obligatoria

- Nombre.
- Tipo.

## Opcional

- Categoría padre.
- Ícono.
- Color.
- Orden de visualización.

---

# 10. Información mostrada

El árbol de categorías deberá mostrar:

- Nombre.
- Ícono o color, cuando exista.
- Subcategorías, indentadas bajo su categoría padre.
- Estado.

Ejemplo:

```text
Alimentación
  Supermercado
  Restaurantes
  Café
```

---

# 11. Casos de uso

## Crear categoría raíz

Permite registrar una nueva categoría de nivel superior.

## Crear subcategoría

Permite registrar una categoría hija de una categoría existente del mismo tipo.

## Editar categoría

Permite modificar nombre, ícono, color y orden. No permite cambiar el tipo si la categoría ya tiene transacciones asociadas.

## Desactivar categoría

Permite dejar de utilizar una categoría en nuevas transacciones, conservando el historial.

## Reactivar categoría

Permite volver a utilizar una categoría previamente desactivada.

## Reordenar categorías

Permite cambiar el orden de visualización dentro de un mismo nivel.

## Consultar árbol de categorías

Permite obtener la estructura completa de categorías activas, agrupada por tipo.

---

# 12. Reglas de negocio

## RN-CAT-001

Toda categoría pertenece exactamente a un usuario.

## RN-CAT-002

Una categoría posee un único tipo: `INCOME` o `EXPENSE`.

## RN-CAT-003

Una categoría hija deberá tener el mismo tipo que su categoría padre.

## RN-CAT-004

Durante el MVP la jerarquía tendrá como máximo dos niveles: categoría raíz y subcategoría.

## RN-CAT-005

Una categoría no puede ser su propia categoría padre.

## RN-CAT-006

Una transacción podrá tener asignada únicamente una categoría.

## RN-CAT-007

Una categoría inactiva no podrá asignarse a nuevas transacciones.

## RN-CAT-008

Una categoría con transacciones asociadas no podrá eliminarse físicamente; únicamente podrá desactivarse.

## RN-CAT-009

Cambiar el nombre, ícono o color de una categoría no deberá alterar el historial de transacciones ya clasificadas.

## RN-CAT-010

Las transacciones de tipo `TRANSFER` y `CREDIT_CARD_PAYMENT` no deberán utilizar categorías de gasto.

## RN-CAT-011

El usuario únicamente podrá consultar y modificar sus propias categorías.

---

# 13. Validaciones

## Nombre

- Obligatorio.
- Máximo 120 caracteres.
- Se eliminan espacios al inicio y al final.
- No deberá duplicarse (sin distinguir mayúsculas) entre categorías del mismo nivel, mismo tipo y mismo padre.

## Tipo

Debe ser `INCOME` o `EXPENSE`.

## Categoría padre

Opcional. Cuando se proporciona, debe:

- Pertenecer al mismo usuario.
- Tener el mismo tipo que la categoría hija.
- No ser, a su vez, una subcategoría (para respetar el límite de dos niveles).

## Ícono y color

Opcionales. Sin restricciones funcionales adicionales durante el MVP.

---

# 14. Estados

Las categorías podrán encontrarse en:

```text
ACTIVE
INACTIVE
```

Solo las categorías activas podrán asignarse a nuevas transacciones. Las transacciones históricas conservarán la referencia aunque la categoría se desactive.

---

# 15. Ordenamiento

Por defecto el árbol se mostrará:

1. Agrupado por tipo (Ingresos, Gastos).
2. Por orden de visualización configurado por el usuario.
3. Alfabéticamente cuando no exista un orden explícito.

---

# 16. Filtros

El MVP permitirá filtrar por:

- Tipo.
- Estado.
- Texto.

---

# 17. Integración con Transactions

Toda transacción de tipo `INCOME` o `EXPENSE` podrá referenciar una categoría.

El registro de una transacción deberá validar que la categoría:

- Exista.
- Pertenezca al usuario autenticado.
- Esté activa.
- Tenga el mismo tipo que la transacción.

---

# 18. Integración con Budgets

Los presupuestos utilizarán categorías de tipo `EXPENSE` como mecanismo de agrupación.

Categories no será propietario de los presupuestos; únicamente proporciona la clasificación que Planning consumirá mediante contratos públicos.

---

# 19. Integración con Dashboard

El Dashboard utilizará las categorías para mostrar el bloque "Gastos por categoría", calculado a partir de transacciones confirmadas del mes.

---

# 20. Estados vacíos

## Sin categorías personalizadas

Si el usuario desactiva todo el catálogo predeterminado sin crear las propias, deberá mostrarse un mensaje similar a:

```text
No tienes categorías activas de este tipo.

Crea una categoría para poder clasificar tus movimientos.
```

---

# 21. Criterios de aceptación

## CA-CAT-001

El usuario puede crear una categoría raíz.

## CA-CAT-002

El usuario puede crear una subcategoría de una categoría existente del mismo tipo.

## CA-CAT-003

El usuario puede editar el nombre, ícono, color y orden de una categoría.

## CA-CAT-004

El usuario puede desactivar una categoría sin perder el historial de transacciones asociadas.

## CA-CAT-005

Una categoría inactiva no aparece disponible al registrar una nueva transacción.

## CA-CAT-006

Una categoría con transacciones asociadas no puede eliminarse físicamente.

## CA-CAT-007

Una subcategoría siempre pertenece al mismo tipo que su categoría padre.

## CA-CAT-008

Un usuario no puede consultar ni modificar categorías de otro usuario.

---

# 22. Rendimiento

El árbol completo de categorías de un usuario deberá cargarse en una sola consulta, dado que el volumen esperado por usuario es bajo (decenas, no miles de registros).

---

# 23. Riesgos

## Jerarquías demasiado profundas

**Mitigación:** limitar el MVP a dos niveles y validar la restricción en el dominio.

## Categorías duplicadas con distinto nombre

**Mitigación:** el MVP no impide categorías semánticamente similares (por ejemplo "Comida" y "Alimentación"); podrá abordarse en una fase posterior mediante sugerencias.

## Desactivación accidental de una categoría muy utilizada

**Mitigación:** mostrar advertencia antes de desactivar una categoría con transacciones recientes.

---

# 24. Dependencias

Categories depende de:

- Authentication.

Categories es utilizado por:

- Transactions.
- Budgets.
- Dashboard.
- Reports (futuro).

Categories no depende de Transactions, Budgets ni Dashboard.

---

# 25. Pruebas

## Unitarias

- Validación de nombre.
- Validación de tipo.
- Validación de coincidencia de tipo entre padre e hijo.
- Validación de profundidad máxima.

## Integración

- Crear categoría raíz.
- Crear subcategoría.
- Editar categoría.
- Desactivar categoría.
- Consultar árbol completo.

## End-to-End

- Crear una categoría y utilizarla al registrar un gasto.
- Intentar asignar una categoría inactiva a una transacción nueva.
- Confirmar que un usuario no ve categorías de otro usuario.

---

# 26. Decisiones funcionales

## CAT-001

Las categorías pertenecen al contexto Money.

## CAT-002

El MVP limita la jerarquía a dos niveles.

## CAT-003

Una transacción utiliza como máximo una categoría.

## CAT-004

Las categorías nunca se eliminan físicamente si tienen historial; únicamente se desactivan.

## CAT-005

El catálogo inicial de categorías es editable en su totalidad; no existen categorías bloqueadas "del sistema".

---

# 27. Documentos relacionados

- `docs/01-domain/categories.md`
- `docs/01-domain/transactions.md`
- `docs/01-domain/budgets.md`
- `docs/02-architecture/database.md`
- `docs/03-features/transactions.md`
- `docs/03-features/budgets.md`
- `docs/04-api/categories.md`
- `docs/05-ui/categories.md`

---

# 28. Impacto en el producto

Categories no mueve dinero, pero es la funcionalidad que le da sentido a "¿en qué gasto mi dinero?".

Un buen diseño de esta funcionalidad permite que el Dashboard, los presupuestos y los reportes futuros puedan agrupar la información financiera del usuario de forma clara, sin obligarlo a pensar en términos contables.
