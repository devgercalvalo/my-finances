# Mis Finanzas

# UI Specification

## Transactions

**Archivo:** `docs/05-ui/transactions.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Movimientos (historial) y los cinco formularios especializados de registro (ingreso, gasto, transferencia, pago de tarjeta, ajuste), además del flujo de reversa.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/transactions.md`.

---

# 2. Pantallas y flujos cubiertos

```text
/transactions
/transactions/[transactionId]
Formularios (modales o rutas dedicadas):
  Registrar ingreso
  Registrar gasto
  Transferir
  Pagar tarjeta
  Ajustar saldo
```

---

# 3. `/transactions` — Historial

## Layout

```text
┌───────────────────────────────────────────────────┐
│ Movimientos          [ + Ingreso ] [ + Gasto ] [ ⋯ ] │
├───────────────────────────────────────────────────┤
│ Filtros: Fechas · Cuenta · Categoría · Tipo · Estado  │
│ Buscar: [_______________________]                    │
├───────────────────────────────────────────────────┤
│ Amazon              HSBC Crédito    18 ago    -$850   │
│ Nómina              BBVA            15 ago  +$24,000  │
│ Transferencia a Nu  BBVA → Nu        14 ago    $5,000  │
├───────────────────────────────────────────────────┤
│                 « Anterior · Siguiente »              │
└───────────────────────────────────────────────────┘
```

El menú "⋯" agrupa las acciones menos frecuentes: Transferir, Pagar tarjeta, Ajustar saldo — evitando saturar la barra superior con seis botones (`docs/03-features/dashboard.md` prioriza Ingreso/Gasto como las acciones más comunes).

Cada fila usa color semántico según el tipo (`docs/05-ui/design-system.md`, sección 4.2): positivo para ingresos, negativo para gastos, neutral para transferencias y pagos de tarjeta.

## Estado vacío

```text
Aún no has registrado movimientos.

Registra tu primer ingreso o gasto para comenzar a ver tu historial financiero.
```

## Sin resultados para un filtro

```text
No encontramos movimientos con estos filtros.

Intenta ajustar el rango de fechas o los criterios de búsqueda.
```

---

# 4. Formulario: Registrar ingreso / gasto

## Layout

```text
┌───────────────────────────────┐
│ Registrar gasto                 │
│                                │
│ Cuenta        [ Selector ▾ ]   │
│ Categoría     [ Selector ▾ ]   │ (recomendada, no obligatoria en gasto)
│ Monto         [____________]  │
│ Fecha         [____________]  │
│ Descripción   [____________]  │
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

El selector de categoría solo muestra categorías activas del mismo tipo (`INCOME` o `EXPENSE`) que el formulario abierto (RN-CAT-007, RN-TXN-005 vía tipo).

---

# 5. Formulario: Transferir

```text
┌───────────────────────────────┐
│ Transferir                     │
│                                │
│ Cuenta origen  [ Selector ▾ ]  │
│ Cuenta destino [ Selector ▾ ]  │
│ Monto          [____________] │
│ Fecha          [____________] │
│ Descripción    [____________] │
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

Sin campo de categoría (RN-TXN-005). Si origen y destino coinciden, se muestra un error inline antes de enviar (RN-TXN-009).

---

# 6. Formulario: Pagar tarjeta

```text
┌───────────────────────────────┐
│ Pagar tarjeta                  │
│                                │
│ Cuenta de pago [ Selector ▾ ]  │
│ Tarjeta a pagar[ Selector ▾ ]  │ (solo cuentas CREDIT_CARD)
│ Monto          [____________] │
│ Fecha          [____________] │
│ Descripción    [____________] │
│                                │
│ [ Cancelar ]      [ Guardar ]  │
└───────────────────────────────┘
```

El selector "Tarjeta a pagar" solo lista cuentas de tipo `CREDIT_CARD` (ADR-001). Sin campo de categoría.

---

# 7. Formulario: Ajustar saldo

Mismo layout que Ingreso/Gasto, sin selector de categoría, con ayuda visible: "Usa este formulario para capturar el saldo inicial de una cuenta o corregir una discrepancia excepcional" (`docs/03-features/transactions.md`, sección 6).

---

# 8. `/transactions/[transactionId]` — Detalle

```text
┌─────────────────────────────────────┐
│ Amazon                    [ Revertir ] │
│ Compras · 18 ago 2026 · Confirmada     │
│                                        │
│ HSBC Crédito              -$850        │
└─────────────────────────────────────┘
```

Para transacciones con más de un movimiento (transferencias, pagos de tarjeta), se listan ambos movimientos con su cuenta e importe.

Si la transacción está `REVERSED`, se muestra un enlace a la transacción de reversa relacionada, y viceversa.

El botón "Revertir" solo aparece sobre transacciones `CONFIRMED` (RN-TXN-011).

---

# 9. Confirmación de reversa

```text
¿Revertir este movimiento?

Se creará un nuevo movimiento que cancela este, y ambos quedarán visibles en tu historial. Esta acción no se puede deshacer.

[ Cancelar ]     [ Revertir ]
```

---

# 10. Estados

- **Carga:** skeleton de filas mientras se resuelve el historial.
- **Envío de formulario:** botón deshabilitado, sin doble envío.
- **Error de validación:** mensaje junto al campo correspondiente (cuenta inactiva, monto inválido, cuentas iguales en transferencia).

---

# 11. Responsive

- Escritorio: tabla o lista con columnas (descripción, cuenta, categoría, fecha, importe).
- Móvil: tarjetas apiladas por transacción, con la misma información en formato vertical.

---

# 12. Accesibilidad

- Los formularios especializados tienen encabezados claros que identifican qué tipo de operación se está registrando.
- El color de cada fila del historial siempre acompaña texto o signo, nunca es la única señal (`docs/05-ui/design-system.md`, sección 8).

---

# 13. Documentos relacionados

- `docs/03-features/transactions.md`
- `docs/04-api/transactions.md`
- `docs/02-architecture/decisions/ADR-002-transaction-model.md`
- `docs/05-ui/accounts.md`
- `docs/05-ui/categories.md`
- `docs/05-ui/dashboard.md`

---

# 14. Impacto en el producto

Presentar cinco formularios especializados en vez de uno genérico es la decisión de interfaz más importante de esta pantalla: le permite al usuario pensar en sus propios términos ("voy a registrar un gasto") sin conocer el modelo técnico de Transaction/Movement.
