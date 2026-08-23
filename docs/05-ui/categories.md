# Mis Finanzas

# UI Specification

## Categories

**Archivo:** `docs/05-ui/categories.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de administración de categorías, accesible desde Configuración (`docs/05-ui/navigation.md`, sección 3).

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/categories.md`.

---

# 2. Pantalla cubierta

```text
/settings/categories
```

---

# 3. Layout

```text
┌─────────────────────────────────────────────┐
│ Categorías                    [ + Categoría ] │
├─────────────────────────────────────────────┤
│ [ Ingresos ]  [ Gastos ]  ← pestañas           │
├─────────────────────────────────────────────┤
│ Alimentación                          ⋮        │
│    Supermercado                        ⋮        │
│    Restaurantes                        ⋮        │
│    Café                                ⋮        │
│ Transporte                            ⋮        │
│    Gasolina                            ⋮        │
├─────────────────────────────────────────────┤
│ (arrastrar para reordenar dentro de un nivel)  │
└─────────────────────────────────────────────┘
```

Las pestañas "Ingresos"/"Gastos" reflejan directamente el tipo de categoría (RN-CAT-002); no existe una vista mixta.

El menú "⋮" por categoría ofrece: Editar, Agregar subcategoría (solo en categorías raíz, RN-CAT-004), Desactivar/Activar.

---

# 4. Formulario: Nueva categoría / subcategoría

```text
┌───────────────────────────────┐
│ Nueva categoría                 │
│                                │
│ Nombre        [____________]  │
│ Tipo          [ Ingresos ▾ ]   │ (heredado si es subcategoría)
│ Ícono         [ Selector ▾ ]   │ (opcional)
│ Color         [ Selector ▾ ]   │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

Al crear una subcategoría desde el menú "⋮" de una categoría raíz, el campo "Tipo" queda fijo (heredado, RN-CAT-003) y no editable.

---

# 5. Reordenamiento

Arrastrar y soltar dentro del mismo nivel y mismo padre (`docs/03-features/categories.md`, sección 15). En dispositivos táctiles o sin soporte de arrastre, se ofrece una alternativa mediante flechas "subir/bajar" en el menú "⋮".

---

# 6. Confirmación de desactivación

```text
¿Desactivar esta categoría?

No podrás usarla en nuevos movimientos, pero tus transacciones anteriores conservarán esta clasificación.

[ Cancelar ]     [ Desactivar ]
```

---

# 7. Estados

## Sin categorías activas de un tipo

```text
No tienes categorías activas de este tipo.

Crea una categoría para poder clasificar tus movimientos.
```

## Envío de formulario

Botón deshabilitado durante el guardado.

---

# 8. Selector de categoría en otros formularios

El componente de selección de categoría usado en Movimientos y Presupuestos (`docs/05-ui/transactions.md`, `docs/05-ui/budgets.md`) reutiliza esta misma jerarquía visual (categoría → subcategorías indentadas), filtrando solo categorías activas del tipo correspondiente.

---

# 9. Responsive

- Escritorio: árbol expandido por defecto.
- Móvil: árbol colapsado por categoría raíz, expandible al tocar.

---

# 10. Accesibilidad

- El árbol es navegable por teclado (expandir/colapsar, mover foco entre niveles).
- El reordenamiento por arrastre siempre tiene una alternativa no dependiente del mouse/touch (sección 5).

---

# 11. Documentos relacionados

- `docs/03-features/categories.md`
- `docs/04-api/categories.md`
- `docs/05-ui/transactions.md`
- `docs/05-ui/budgets.md`
- `docs/05-ui/settings.md`

---

# 12. Impacto en el producto

Aunque Categories vive dentro de Configuración y no en la navegación principal, su claridad visual determina qué tan útil resulta el desglose de gastos en el Dashboard y en Reportes.
