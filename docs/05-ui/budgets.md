# Mis Finanzas

# UI Specification

## Budgets

**Archivo:** `docs/05-ui/budgets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Presupuestos: listado con consumo, creación, edición y duplicado.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/budgets.md`.

---

# 2. Pantallas cubiertas

```text
/budgets
/budgets/new
/budgets/[budgetId]
```

---

# 3. `/budgets` — Listado

## Layout

```text
┌─────────────────────────────────────────────┐
│ Presupuestos · agosto 2026    [ + Presupuesto ]│
├─────────────────────────────────────────────┤
│ Alimentación                                   │
│ ████████████░░░░  72%    $5,750 / $8,000       │
├─────────────────────────────────────────────┤
│ Entretenimiento                        Excedido│
│ ████████████████ 128%   $3,850 / $3,000        │
└─────────────────────────────────────────────┘
```

Cada tarjeta usa `Percentage` y color semántico: `positive`/neutral por debajo del porcentaje de alerta, `warning` al superarlo, `negative` + etiqueta "Excedido" al superar 100% (`docs/03-features/budgets.md`, sección 14).

Un selector de periodo (mes/año) permite consultar presupuestos de meses anteriores.

## Estado vacío

```text
Aún no tienes presupuestos.

Crea uno para dar seguimiento a tus categorías de gasto más importantes.
```

---

# 4. `/budgets/new` — Crear presupuesto

```text
┌───────────────────────────────┐
│ Nuevo presupuesto               │
│                                │
│ Nombre         [____________] │
│ Categorías     [ Selector ▾ ]  │ (multi-selección, solo EXPENSE)
│ Periodo        [ agosto 2026 ▾]│
│ Monto          [____________] │
│ Alerta en (%)  [ 80 ]          │
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

El selector de categorías reutiliza el árbol de `docs/05-ui/categories.md`, filtrado a tipo `EXPENSE` (RN-BUD-002).

---

# 5. `/budgets/[budgetId]` — Detalle

```text
┌─────────────────────────────────────┐
│ Alimentación              [ Editar ▾ ] │
│ Categorías: Alimentación, Café         │
│                                        │
│ Presupuestado    $8,000                │
│ Gastado          $5,750                │
│ Disponible       $2,250                │
│ ████████████░░░░ 72%                  │
├─────────────────────────────────────┤
│ Movimientos que consumen este         │
│ presupuesto (filtro de Transactions)  │
└─────────────────────────────────────┘
```

Menú "Editar ▾": Editar presupuesto, Duplicar para el siguiente mes, Desactivar.

---

# 6. Confirmación de desactivación

```text
¿Desactivar este presupuesto?

Dejará de calcular tu consumo mensual, pero conservarás su historial.

[ Cancelar ]     [ Desactivar ]
```

---

# 7. Estados

- **Carga:** skeleton de tarjetas.
- **Envío de formulario:** botón deshabilitado durante el guardado.
- **Sin movimientos en el periodo:** el detalle muestra 0% de consumo sin tratarlo como error.

---

# 8. Responsive

- Escritorio: grid de tarjetas (2-3 columnas).
- Móvil: lista de una columna.

---

# 9. Accesibilidad

- La barra de progreso incluye el porcentaje como texto, no solo como barra visual.
- El estado "Excedido" se anuncia con texto, no solo con el color `negative` (`docs/05-ui/design-system.md`, sección 8).

---

# 10. Documentos relacionados

- `docs/03-features/budgets.md`
- `docs/04-api/budgets.md`
- `docs/05-ui/categories.md`
- `docs/05-ui/dashboard.md`

---

# 11. Impacto en el producto

La claridad visual del consumo (barra + cifra + porcentaje) es lo que convierte un presupuesto de una cifra abstracta en una señal que el usuario puede interpretar en segundos, tanto aquí como en el Dashboard.
