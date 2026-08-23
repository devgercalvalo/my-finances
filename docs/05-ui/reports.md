# Mis Finanzas

# UI Specification

## Reports

**Archivo:** `docs/05-ui/reports.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Reportes: selección de rango de fechas, resumen del periodo, desglose por categoría y exportación.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/reports.md`.

---

# 2. Pantalla cubierta

```text
/reports
```

---

# 3. Layout

```text
┌─────────────────────────────────────────────┐
│ Reportes                                        │
│ Rango: [ 1 ene 2026 ] a [ 21 ago 2026 ]  [ Exportar CSV ]│
├───────────────────────┬─────────────────────┤
│ Ingresos    $312,000     │ Gastos por categoría   │
│ Gastos      $198,500     │ Alimentación  21%      │
│ Ahorro      $113,500     │ Transporte    15%      │
│                          │ Vivienda      12%      │
├───────────────────────┴─────────────────────┤
│ Detalle de movimientos (mismo componente de       │
│ docs/05-ui/transactions.md, sin límite al mes actual)│
└─────────────────────────────────────────────┘
```

Por defecto, el rango se inicializa en el mes actual (mismo periodo que el Dashboard), para que el usuario entienda que Reportes es una extensión de lo que ya ve ahí, no una herramienta distinta.

---

# 4. Selector de rango de fechas

Presets rápidos: "Este mes", "Mes anterior", "Este año", "Rango personalizado". El rango máximo aceptado es 24 meses (RN de validación en `docs/04-api/reports.md`, sección 3); si el usuario intenta un rango mayor, se muestra un mensaje explicando el límite antes de enviar la consulta.

---

# 5. Exportar CSV

El botón "Exportar CSV" respeta exactamente los filtros vigentes en pantalla (rango, cuenta, categoría, tipo — RN-REP-004). Al hacer clic, el navegador descarga el archivo directamente; no se abre una pantalla intermedia.

---

# 6. Estados

## Sin movimientos en el rango

```text
No encontramos movimientos en este rango de fechas.

Intenta ampliar el periodo seleccionado.
```

## Carga

Skeleton sobre los tres bloques (resumen, categorías, detalle) mientras se resuelve la consulta.

---

# 7. Diferenciación visual con el Dashboard

Un texto de apoyo bajo el título aclara el propósito distinto de esta pantalla:

```text
A diferencia del Dashboard, aquí puedes examinar cualquier periodo y exportar tu información.
```

---

# 8. Responsive

- Escritorio: dos columnas (resumen/categorías) sobre el detalle.
- Móvil: bloques apilados; el selector de rango se colapsa a un control compacto en la parte superior.

---

# 9. Accesibilidad

- El selector de rango de fechas es completamente operable por teclado.
- El botón de exportación indica claramente el formato del archivo (CSV) antes de descargar.

---

# 10. Documentos relacionados

- `docs/03-features/reports.md`
- `docs/04-api/reports.md`
- `docs/05-ui/transactions.md`
- `docs/05-ui/categories.md`
- `docs/05-ui/dashboard.md`

---

# 11. Impacto en el producto

Reportes le da al usuario la confianza de que, si el Dashboard no es suficiente, siempre puede examinar el detalle completo por su cuenta, sin depender de una hoja de cálculo externa.
