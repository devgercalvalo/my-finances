# Mis Finanzas

# UI Specification

## Liabilities

**Archivo:** `docs/05-ui/liabilities.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la sección "Patrimonio → Deudas": listado, registro de un pasivo, actualización de saldo y patrimonio neto consolidado.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/liabilities.md`.

---

# 2. Pantallas cubiertas

```text
/wealth
/wealth/liabilities/new
/wealth/liabilities/[liabilityId]
```

`/wealth` funciona como la vista consolidada de patrimonio (activos + deudas + patrimonio neto); `/wealth/assets` y `/wealth/liabilities` (`docs/05-ui/assets.md`) son sus subsecciones de detalle.

---

# 3. `/wealth` — Vista consolidada

## Layout

```text
┌─────────────────────────────────────────────┐
│ Patrimonio neto                                │
│ $1,827,220                                     │
├───────────────────────┬─────────────────────┤
│ Activos                 │ Deudas                │
│ $3,770,000               │ $1,826,200            │
│ [ Ver detalle → ]         │ [ Ver detalle → ]      │
└───────────────────────┴─────────────────────┘
```

"Deudas" en esta vista consolidada incluye tanto la deuda de tarjetas de crédito (obtenida de Money) como los pasivos de Wealth, presentados como una sola cifra al usuario (`docs/03-features/liabilities.md`, sección 18) aunque provengan de dos fuentes distintas.

---

# 4. `/wealth/liabilities` — Listado de pasivos

```text
┌─────────────────────────────────────────────┐
│ Deudas                          [ + Deuda ]    │
├─────────────────────────────────────────────┤
│ Hipoteca — Casa Familiar                       │
│ $1,850,000 pendientes                           │
├─────────────────────────────────────────────┤
│ Crédito automotriz — Mazda CX-5                │
│ $185,000 pendientes                             │
└─────────────────────────────────────────────┘
```

**Nota importante:** las tarjetas de crédito nunca aparecen en este listado (RN-LIA-006). Un texto de apoyo lo aclara:

```text
La deuda de tus tarjetas de crédito se muestra en Cuentas, no aquí.
```

## Estado vacío

```text
Aún no has registrado deudas.

Agrega tus créditos o préstamos para ver tu patrimonio neto completo.
```

---

# 5. `/wealth/liabilities/new` — Registrar pasivo

```text
┌───────────────────────────────┐
│ Nueva deuda                     │
│                                │
│ Nombre                [_______] │
│ Tipo                  [ Sel. ▾ ] │
│ Moneda                [ Sel. ▾ ] │
│ Saldo pendiente        [_______] │
│ Monto original          [_______] │ (opcional)
│ Fecha de contratación   [_______] │ (opcional)
│ Fecha estimada liquidación [___] │ (opcional)
│ Activo relacionado      [ Sel. ▾ ] │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]   │
└───────────────────────────────┘
```

---

# 6. `/wealth/liabilities/[liabilityId]` — Detalle

```text
┌─────────────────────────────────────┐
│ Hipoteca — Casa Familiar     [ ⋯ ]      │
│ Relacionada con: Casa Familiar          │
│                                        │
│ Saldo pendiente                        │
│ $1,850,000 (actualizado: 1 ago 2026)   │
├─────────────────────────────────────┤
│ Historial de saldo    [ + Actualizar ] │
│ 1 ago 2026     $1,850,000   Pago        │
│ 1 jul 2026     $1,865,000   Pago        │
└─────────────────────────────────────┘
```

Menú "⋯": Editar información, Asociar/cambiar activo relacionado, Liquidar, Cancelar.

---

# 7. Formulario: Actualizar saldo pendiente

```text
┌───────────────────────────────┐
│ Actualizar saldo pendiente       │
│                                │
│ Fecha           [____________] │
│ Nuevo saldo     [____________] │
│ Origen          [ Sel. ▾ ]      │ (Manual, Pago, Importación, Ajuste)
│ Notas           [____________] │ (opcional)
│                                │
│ [ Cancelar ]      [ Guardar ]   │
└───────────────────────────────┘
```

Nota visible bajo el formulario (transparencia sobre el alcance del MVP, `docs/03-features/liabilities.md` sección 12):

```text
Este saldo se actualiza manualmente. Aún no calculamos automáticamente
el efecto de tus pagos registrados en Movimientos.
```

Si el nuevo saldo es cero, se ofrece inmediatamente la acción "Marcar como liquidada" (RN-LIA-005).

---

# 8. Confirmación de liquidación / cancelación

```text
¿Marcar esta deuda como liquidada?

Dejará de sumar a tu patrimonio, pero conservarás todo su historial.

[ Cancelar ]     [ Marcar como liquidada ]
```

---

# 9. Estados

- **Carga:** skeleton de tarjetas.
- **Envío de formulario:** botón deshabilitado durante el guardado.

---

# 10. Responsive

- Escritorio: dos columnas (activos/deudas) en `/wealth`; grid de tarjetas en el listado.
- Móvil: bloques apilados verticalmente.

---

# 11. Accesibilidad

- El saldo pendiente siempre se presenta con la fecha del último registro visible como texto.
- Las acciones de liquidar/cancelar requieren confirmación explícita.

---

# 12. Documentos relacionados

- `docs/03-features/liabilities.md`
- `docs/04-api/liabilities.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/05-ui/assets.md`
- `docs/05-ui/accounts.md`
- `docs/05-ui/dashboard.md`

---

# 13. Impacto en el producto

Dejar explícito, dentro de la propia interfaz, que las tarjetas de crédito no viven aquí evita que el usuario intente duplicar su deuda y refuerza, de forma visible, la decisión arquitectónica de ADR-001.
