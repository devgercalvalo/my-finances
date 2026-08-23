# Mis Finanzas

# UI Specification

## Accounts

**Archivo:** `docs/05-ui/accounts.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Cuentas: listado, creación, edición y archivado.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/accounts.md`.

---

# 2. Pantallas cubiertas

```text
/accounts
/accounts/new
/accounts/[accountId]
```

---

# 3. `/accounts` — Listado

## Layout

```text
┌─────────────────────────────────────────────┐
│ Cuentas                     [ + Nueva cuenta ] │
├─────────────────────────────────────────────┤
│ Filtros: Estado · Tipo · Buscar                │
├─────────────────────────────────────────────┤
│ [ BBVA Nómina ]  [ Nu Ahorro ]  [ HSBC Crédito ]│
│   $28,500          $15,800         -$6,200      │
└─────────────────────────────────────────────┘
```

Cada tarjeta muestra: nombre, tipo (ícono o etiqueta), saldo (`CurrencyAmount`), estado si no es `ACTIVE`.

Ordenamiento por defecto: activas primero, alfabéticamente (`docs/03-features/accounts.md`, sección 15).

## Estado vacío

```text
Aún no tienes cuentas.

Comienza agregando la primera para registrar tus movimientos.
[ + Nueva cuenta ]
```

---

# 4. `/accounts/new` — Crear cuenta

## Layout

```text
┌───────────────────────────────┐
│ Nueva cuenta                   │
│                                │
│ Nombre        [____________]  │
│ Tipo          [ Selector ▾ ]   │
│ Moneda        [ Selector ▾ ]   │
│ Institución   [____________]  │ (opcional)
│ Descripción   [____________]  │ (opcional)
│ Fecha apertura[____________]  │ (opcional)
│                                │
│ [ Cancelar ]     [ Guardar ]   │
└───────────────────────────────┘
```

## Selector de tipo

Muestra los seis tipos con su ícono correspondiente (`docs/03-features/accounts.md`, sección 6): Cuenta bancaria, Efectivo, Wallet digital, Cuenta de ahorro, Cuenta de inversión, Tarjeta de crédito.

## Validación

Errores por campo (`docs/03-features/accounts.md`, sección 12), no solo un mensaje general.

---

# 5. `/accounts/[accountId]` — Detalle

## Layout

```text
┌─────────────────────────────────────────────┐
│ BBVA Nómina                    [ Editar ▾ ]   │
│ Cuenta bancaria · MXN                         │
│                                                │
│ Saldo actual                                  │
│ $28,500                                       │
├─────────────────────────────────────────────┤
│ Movimientos recientes de esta cuenta          │
│ (lista filtrada, ver docs/05-ui/transactions.md) │
└─────────────────────────────────────────────┘
```

## Menú "Editar ▾"

- Editar información.
- Archivar cuenta (con confirmación explícita, dado que afecta disponibilidad para nuevas operaciones).

## Tarjetas de crédito

Cuando `accountType = CREDIT_CARD`, el saldo negativo se etiqueta explícitamente como "Deuda actual" para evitar que un valor negativo se lea como un error (ADR-001).

---

# 6. Confirmación de archivado

```text
¿Archivar esta cuenta?

No podrás registrar nuevos movimientos en ella, pero conservará todo su historial.

[ Cancelar ]     [ Archivar ]
```

Refuerza RN-ACC-004/RN-ACC-005: nunca se ofrece "eliminar" una cuenta con historial, solo archivarla.

---

# 7. Estados

- **Carga:** skeleton de tarjetas mientras se resuelve el listado o el detalle.
- **Error:** mensaje amigable con opción de reintentar.
- **Envío de formulario:** botón deshabilitado durante el guardado, sin doble envío.

---

# 8. Responsive

- Escritorio: grid de tarjetas (3 columnas aproximadamente).
- Móvil: lista de una columna, formularios de ancho completo.

---

# 9. Accesibilidad

- Etiquetas visibles en todos los campos del formulario.
- La confirmación de archivado es navegable por teclado y requiere una acción explícita (no se archiva con un solo clic accidental).

---

# 10. Documentos relacionados

- `docs/03-features/accounts.md`
- `docs/04-api/accounts.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/05-ui/design-system.md`
- `docs/05-ui/dashboard.md`

---

# 11. Impacto en el producto

Esta pantalla es el punto de entrada para que el usuario entienda "dónde vive su dinero", y la base sobre la que se apoyan Movimientos, Presupuestos y el Dashboard.
