# Mis Finanzas

# UI Specification

## Dashboard

**Archivo:** `docs/05-ui/dashboard.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout visual de la pantalla principal de Mis Finanzas, consumiendo el contrato de `docs/04-api/dashboard.md`.

Asume las bases de `docs/05-ui/design-system.md` y `docs/05-ui/navigation.md`.

---

# 2. Layout general

```text
┌─────────────────────────────────────────────────┐
│ Saludo · "Hola, María"                            │
├─────────────────────────────────────────────────┤
│ Resumen del mes           │ Estado financiero      │
│ Ingresos / Gastos / Ahorro│ Balance / Patrimonio / Deuda │
├─────────────────────────────────────────────────┤
│ Mis cuentas (tarjetas horizontales o en grid)      │
├───────────────────────┬─────────────────────────┤
│ Gastos por categoría    │ Presupuestos             │
├───────────────────────┼─────────────────────────┤
│ Metas                   │ Últimos movimientos      │
├─────────────────────────────────────────────────┤
│ Recomendaciones                                    │
├─────────────────────────────────────────────────┤
│ Acciones rápidas (botones)                         │
└─────────────────────────────────────────────────┘
```

En móvil, los bloques se apilan verticalmente en el orden mostrado, priorizando Resumen del mes y Estado financiero en la parte superior.

---

# 3. Bloque: Resumen del mes

Tres cifras destacadas (`CurrencyAmount`, `docs/05-ui/design-system.md` sección 10): Ingresos, Gastos, Ahorro. Ingresos en color `positive`, Gastos en color `negative`, Ahorro en `positive` si es mayor a cero.

---

# 4. Bloque: Estado financiero

Balance disponible, Patrimonio, Deuda — cada uno como una cifra destacada con etiqueta. Deuda siempre se presenta en color `negative` (nunca se suaviza, principio de honestidad financiera).

---

# 5. Bloque: Mis cuentas

Una tarjeta por cuenta activa (nombre, tipo, saldo). Las tarjetas de crédito muestran su saldo negativo con una etiqueta adicional "Deuda" para evitar ambigüedad (complementa `docs/03-features/dashboard.md`, sección 9).

**Orden** (decisión del usuario, 7 de diciembre de 2026): de mayor a menor saldo, así las tarjetas de crédito con deuda quedan al final, con la más endeudada hasta abajo. A igual saldo, por nombre. Solo aplica aquí: la pantalla de Cuentas sigue alfabética (`docs/03-features/accounts.md`, sección 15). Implementado en `src/modules/insights/dashboard/domain/account-order.ts`.

Acción disponible: ir al detalle de la cuenta (`docs/05-ui/accounts.md`).

---

# 6. Bloque: Gastos por categoría

Lista o gráfica simple de barras horizontales con las categorías de mayor gasto del mes y su porcentaje. Máximo 5-6 categorías visibles; el resto se agrupa como "Otros" o se accede vía "Ver todo" hacia Reportes.

---

# 7. Bloque: Presupuestos

Tarjetas compactas por presupuesto activo, mostrando `Percentage` y `StatusBadge` (`Normal` / `Cerca del límite` / `Excedido`). Ordenados priorizando los más cercanos a su límite o ya excedidos (`docs/03-features/dashboard.md`, sección 11).

---

# 8. Bloque: Metas

Tarjetas compactas por meta activa, mostrando `Percentage` de avance. Máximo 3-4 visibles; acceso a "Ver todas" hacia la pantalla de Metas.

---

# 9. Bloque: Últimos movimientos

Lista de las transacciones más recientes (descripción, cuenta, categoría, fecha, importe con color semántico). Acceso a "Ver todo" hacia Movimientos (`docs/05-ui/transactions.md`).

---

# 10. Bloque: Recomendaciones

Lista de mensajes cortos generados por reglas deterministas (`docs/03-features/dashboard.md`, sección 14). Cada recomendación es de solo lectura; ninguna acción del bloque modifica datos automáticamente (RN-DASH-007).

---

# 11. Bloque: Acciones rápidas

Botones: Registrar ingreso, Registrar gasto, Transferir, Pagar tarjeta, Crear presupuesto, Crear meta. Cada uno abre el formulario correspondiente ya definido en su propia pantalla (no duplica lógica de formulario).

---

# 12. Estados

## Primera vez / sin datos

Mensaje de bienvenida invitando a crear la primera cuenta (`docs/03-features/dashboard.md`, sección 18).

## Bloques individuales vacíos

Cada bloque muestra su propio estado vacío (por ejemplo, "Aún no tienes presupuestos"), sin ocultar el bloque completo, para que el usuario sepa que la funcionalidad existe.

## Error

Mensaje amigable con opción de reintentar la carga del Dashboard completo.

---

# 13. Rendimiento percibido

El Dashboard se carga desde un único endpoint (`docs/04-api/dashboard.md`); la interfaz muestra un estado de carga único (skeleton) mientras se resuelve, evitando parpadeos bloque por bloque.

---

# 14. Responsive

- Escritorio: grid de dos columnas para los bloques secundarios (Categorías/Presupuestos, Metas/Movimientos).
- Móvil: una sola columna, orden vertical fijo según sección 2.

---

# 15. Accesibilidad

- Cada bloque tiene un encabezado semántico propio.
- Los colores de estado (positivo/negativo/advertencia) siempre acompañan texto (`docs/05-ui/design-system.md`, sección 4.2).
- Las acciones rápidas son alcanzables por teclado y tienen etiquetas descriptivas, no solo íconos.

---

# 16. Documentos relacionados

- `docs/03-features/dashboard.md`
- `docs/04-api/dashboard.md`
- `docs/05-ui/design-system.md`
- `docs/05-ui/accounts.md`
- `docs/05-ui/transactions.md`
- `docs/05-ui/budgets.md`
- `docs/05-ui/goals.md`

---

# 17. Impacto en el producto

El Dashboard es la pantalla más visitada de Mis Finanzas. Su jerarquía visual (resumen primero, detalle después, recomendaciones al final) refleja directamente cómo el usuario debe procesar su situación financiera: de lo general a lo específico, y de la información a la acción.
