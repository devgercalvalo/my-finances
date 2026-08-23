# Mis Finanzas

# UI Specification

## Navigation

**Archivo:** `docs/05-ui/navigation.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define la estructura de navegación de la aplicación una vez autenticado el usuario, y cómo se agrupan las rutas públicas y privadas.

Asume las bases visuales de `docs/05-ui/design-system.md`.

---

# 2. Estructura de rutas

Sigue los Route Groups definidos en `docs/02-architecture/folder-structure.md` (secciones 6-7):

```text
(auth)      → /login, /forgot-password, /reset-password
(private)   → /dashboard, /accounts, /transactions, /categories,
              /budgets, /goals, /wealth, /reports, /settings
```

---

# 3. Navegación principal (usuario autenticado)

```text
Dashboard
Cuentas
Movimientos
Presupuestos
Metas
Patrimonio
  ├── Activos
  └── Deudas
Reportes
Configuración
```

"Categorías" no tiene un ítem de navegación de primer nivel: se administra desde dentro de Configuración o desde el propio flujo de Movimientos (ver `docs/05-ui/categories.md`), evitando fragmentar la navegación con una sección de bajo uso frecuente.

---

# 4. Layout general

```text
┌───────────────────────────────────────────┐
│ Barra superior: logo · nombre de usuario   │
├───────────┬─────────────────────────────────┤
│           │                                 │
│  Menú     │        Contenido de la          │
│  lateral  │        página actual            │
│           │                                 │
└───────────┴─────────────────────────────────┘
```

En móvil, el menú lateral colapsa a un menú inferior o a un menú desplegable desde la barra superior (decisión de implementación, no estructural).

---

# 5. Elementos de la barra superior

- Nombre o correo del usuario.
- Acceso a Configuración.
- Acción de cerrar sesión.

---

# 6. Estado activo

El ítem de navegación correspondiente a la ruta actual se resalta visualmente. "Patrimonio" se resalta tanto en `/assets` como en `/liabilities`, ya que ambas viven bajo la misma sección conceptual.

---

# 7. Accesos rápidos

El Dashboard incluye accesos rápidos a las acciones más comunes (`docs/03-features/dashboard.md`, sección 15): registrar ingreso, registrar gasto, transferir, pagar tarjeta, crear presupuesto, crear meta. Estos accesos son atajos hacia los mismos formularios ya definidos en cada pantalla, no un flujo paralelo.

---

# 8. Protección de rutas

Toda ruta dentro de `(private)` requiere sesión válida, resuelta del lado servidor (`docs/03-features/authentication.md`, sección 7.6). Un usuario sin sesión es redirigido a `/login`; un usuario autenticado que visita `/login` es redirigido a `/dashboard` (RN-AUTH-004, CA-AUTH-003, CA-AUTH-004).

---

# 9. Responsive

- Escritorio: menú lateral fijo visible.
- Tableta: menú lateral colapsable.
- Teléfono: navegación inferior o menú desplegable, priorizando Dashboard, Movimientos y accesos rápidos.

---

# 10. Accesibilidad

- La navegación es completamente operable por teclado.
- El ítem activo se comunica también mediante texto/atributo, no solo color (`docs/05-ui/design-system.md`, sección 8).

---

# 11. Documentos relacionados

- `docs/02-architecture/folder-structure.md`
- `docs/03-features/authentication.md`
- `docs/03-features/dashboard.md`
- `docs/05-ui/design-system.md`
- `docs/05-ui/dashboard.md`

---

# 12. Impacto en el producto

Una navegación simple, con seis destinos principales como máximo, refuerza el principio de claridad: el usuario nunca debería preguntarse dónde encontrar algo dentro de Mis Finanzas.
