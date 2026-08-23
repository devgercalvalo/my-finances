# Mis Finanzas

# UI Specification

## Goals

**Archivo:** `docs/05-ui/goals.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Metas: listado, creación, registro de aportaciones y cambios de estado.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/goals.md`.

---

# 2. Pantallas cubiertas

```text
/goals
/goals/new
/goals/[goalId]
```

---

# 3. `/goals` — Listado

## Layout

```text
┌─────────────────────────────────────────────┐
│ Metas                          [ + Meta ]      │
├─────────────────────────────────────────────┤
│ Fondo de emergencia          Prioridad alta    │
│ ████████░░░░░░░░ 41%   $125,000 / $300,000     │
├─────────────────────────────────────────────┤
│ Viaje Japón                   Prioridad media  │
│ ████████████░░░░ 42%    $21,000 / $50,000      │
└─────────────────────────────────────────────┘
```

Por defecto solo se muestran metas `ACTIVE`; un filtro permite ver pausadas, completadas y canceladas.

## Estado vacío

```text
Aún no tienes metas financieras.

Crea una para empezar a dar seguimiento a un objetivo, como un fondo de emergencia o un viaje.
```

---

# 4. `/goals/new` — Crear meta

```text
┌───────────────────────────────┐
│ Nueva meta                      │
│                                │
│ Nombre         [____________] │
│ Tipo           [ Selector ▾ ]  │
│ Monto objetivo [____________] │
│ Fecha objetivo [____________] │
│ Prioridad      [ Media ▾ ]     │
│ Descripción    [____________] │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

---

# 5. `/goals/[goalId]` — Detalle

```text
┌─────────────────────────────────────┐
│ Fondo de emergencia       [ Editar ▾ ] │
│ Prioridad alta · Activa                │
│                                        │
│ ████████░░░░░░░░ 41%                  │
│ $125,000 acumulados de $300,000        │
│ Faltan $175,000 · objetivo jun 2027    │
├─────────────────────────────────────┤
│ Aportaciones                            [ + Agregar aportación ]│
│ 15 ago 2026   Transferencia a Nu Ahorro    +$10,000              │
│ 12 jul 2026   Nómina extra                 +$8,000                │
└─────────────────────────────────────┘
```

Menú "Editar ▾": Editar meta, Pausar, Completar, Cancelar (las opciones visibles dependen del estado actual, `docs/03-features/goals.md` sección 14).

---

# 6. Formulario: Agregar aportación

```text
┌───────────────────────────────┐
│ Agregar aportación               │
│                                │
│ Transacción     [ Selector ▾ ]  │ (buscador sobre transacciones existentes)
│ Monto           [____________] │ (máximo: monto disponible de la transacción)
│ Fecha           [____________] │
│                                │
│ [ Cancelar ]      [ Guardar ]   │
└───────────────────────────────┘
```

El selector de transacción reutiliza el buscador de `docs/05-ui/transactions.md`. Si el usuario no encuentra una transacción adecuada, un enlace "Registrar un ingreso primero" lo envía al formulario correspondiente antes de volver a este flujo (RN-GOL-005: toda aportación requiere una transacción real).

---

# 7. Confirmaciones de cambio de estado

```text
¿Pausar esta meta?

Dejará de aparecer entre tus metas activas, pero conservará su progreso. Puedes reactivarla cuando quieras.

[ Cancelar ]     [ Pausar ]
```

```text
¿Marcar esta meta como completada?

[ Cancelar ]     [ Completar ]
```

---

# 8. Estados

- **Carga:** skeleton de tarjetas.
- **Meta sin aportaciones:** mensaje "Todavía no has registrado aportaciones para esta meta." (`docs/03-features/goals.md`, sección 17).
- **Envío de formulario:** botón deshabilitado durante el guardado.

---

# 9. Responsive

- Escritorio: grid de tarjetas (2-3 columnas) en el listado.
- Móvil: lista de una columna; el detalle apila progreso y aportaciones verticalmente.

---

# 10. Accesibilidad

- La barra de progreso incluye el porcentaje como texto.
- Las acciones de cambio de estado siempre requieren confirmación explícita antes de ejecutarse.

---

# 11. Documentos relacionados

- `docs/03-features/goals.md`
- `docs/04-api/goals.md`
- `docs/05-ui/transactions.md`
- `docs/05-ui/dashboard.md`

---

# 12. Impacto en el producto

Vincular visualmente cada aportación a una transacción real (en vez de un monto suelto) refuerza, en la propia interfaz, que una meta en Mis Finanzas nunca es una promesa sin respaldo.
