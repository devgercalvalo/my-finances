# Mis Finanzas

# UI Specification

## Assets

**Archivo:** `docs/05-ui/assets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la sección "Patrimonio → Activos": listado, registro de un activo, historial de valuaciones y cambios de estado.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/assets.md`.

---

# 2. Pantallas cubiertas

```text
/wealth/assets
/wealth/assets/new
/wealth/assets/[assetId]
```

---

# 3. `/wealth/assets` — Listado

## Layout

```text
┌─────────────────────────────────────────────┐
│ Activos                        [ + Activo ]    │
├─────────────────────────────────────────────┤
│ Casa Familiar          Inmueble                │
│ $3,250,000                                     │
├─────────────────────────────────────────────┤
│ Mazda CX-5             Vehículo                │
│ $520,000                                       │
├─────────────────────────────────────────────┤
│ CETES                  Inversión                │
│ $150,000                                       │
└─────────────────────────────────────────────┘
```

Solo se listan activos `ACTIVE` por defecto; un filtro permite ver vendidos/dados de baja.

## Estado vacío

```text
Aún no has registrado activos.

Agrega tus bienes (inmuebles, vehículos, inversiones) para ver tu patrimonio completo.
```

## Advertencia al crear tipo CASH

Si el usuario selecciona el tipo `CASH` al crear un activo, se muestra un aviso contextual:

```text
El dinero que ya está en tus cuentas (bancos, efectivo, wallets) no necesita registrarse aquí:
ya forma parte de tu patrimonio automáticamente. Usa este tipo solo para dinero que no esté
representado por ninguna cuenta.
```

Refuerza RN-AST-005 desde la propia interfaz, sin bloquear la acción (el usuario puede tener un caso legítimo).

---

# 4. `/wealth/assets/new` — Registrar activo

```text
┌───────────────────────────────┐
│ Nuevo activo                    │
│                                │
│ Nombre              [_______] │
│ Tipo                [ Sel. ▾ ] │
│ Moneda              [ Sel. ▾ ] │
│ Valor actual        [_______] │
│ Fecha de adquisición[_______] │ (opcional)
│ Valor de adquisición[_______] │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

---

# 5. `/wealth/assets/[assetId]` — Detalle

```text
┌─────────────────────────────────────┐
│ Casa Familiar               [ ⋯ ]      │
│ Inmueble · Adquirida mar 2019           │
│                                        │
│ Valor actual                           │
│ $3,250,000 (última valuación: jun 2026)│
├─────────────────────────────────────┤
│ Historial de valuaciones  [ + Nueva ]  │
│ jun 2026     $3,250,000    Mercado      │
│ ene 2024     $2,950,000    Estimación   │
│ mar 2019     $2,800,000    Compra       │
└─────────────────────────────────────┘
```

Menú "⋯": Editar información, Marcar como vendido, Dar de baja.

---

# 6. Formulario: Nueva valuación

```text
┌───────────────────────────────┐
│ Nueva valuación                 │
│                                │
│ Fecha           [____________] │
│ Valor           [____________] │
│ Fuente          [ Sel. ▾ ]      │ (Manual, Compra, Mercado, Estimación, Importación)
│ Notas           [____________] │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]   │
└───────────────────────────────┘
```

Esta acción **agrega** una valuación; no existe un modo de edición sobre valuaciones ya guardadas (RN-AST-003).

---

# 7. Confirmación de venta / baja

```text
¿Marcar este activo como vendido?

Dejará de sumar a tu patrimonio actual, pero conservarás todo su historial de valuaciones.

[ Cancelar ]     [ Marcar como vendido ]
```

---

# 8. Estados

- **Carga:** skeleton de tarjetas.
- **Sin valuaciones adicionales:** el historial solo muestra la valuación inicial.
- **Envío de formulario:** botón deshabilitado durante el guardado.

---

# 9. Responsive

- Escritorio: grid de tarjetas en el listado, tabla de historial en el detalle.
- Móvil: lista de una columna; historial de valuaciones como lista vertical.

---

# 10. Accesibilidad

- La fecha de la última valuación siempre es visible como texto junto al valor, no implícita.
- Las acciones de venta/baja requieren confirmación explícita.

---

# 11. Documentos relacionados

- `docs/03-features/assets.md`
- `docs/04-api/assets.md`
- `docs/05-ui/liabilities.md`
- `docs/05-ui/dashboard.md`

---

# 12. Impacto en el producto

Mostrar siempre la fecha de la última valuación evita que el usuario confunda un valor desactualizado con el valor real de su patrimonio en ese momento.
