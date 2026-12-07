# Mis Finanzas

# UI Specification

## Design System

**Archivo:** `docs/05-ui/design-system.md`
**Versión:** 1.1 (dirección visual "Libreta cálida")
**Estado:** Draft
**Última actualización:** 7 de diciembre de 2026

---

# 1. Objetivo

Este documento define las bases visuales compartidas por todas las pantallas de Mis Finanzas: tokens de color, tipografía, espaciado, iconografía y patrones de estado (carga, vacío, error).

El resto de `docs/05-ui/` asume estas bases y no las repite.

---

# 2. Principios de diseño aplicados

Siguiendo `docs/00-product/principles.md`:

- **Claridad antes que cantidad**: cada pantalla resuelve una pregunta, no muchas.
- **Primero utilidad, después estética** (principio 11): ninguna decisión visual sacrifica claridad o velocidad.
- **Honestidad financiera** (principio 13): los colores nunca suavizan un problema real (una deuda no se pinta como algo positivo).

---

# 3. Base tecnológica

Tailwind CSS + shadcn/ui, según `docs/02-architecture/tech-stack.md` (secciones 7-8). Este documento no reemplaza esas decisiones técnicas; define cómo se usan para expresar la identidad visual de Mis Finanzas.

---

# 4. Tokens de color

**Dirección visual: "Libreta cálida"** (decisión del usuario, 7 de diciembre de 2026). Papel y tinta: fondo color papel, tarjetas como hojas un tono más claras, texto en tinta cálida y colores financieros terrosos. Valores en `src/app/globals.css`; ninguna pantalla usa colores fuera de estos tokens.

## 4.1 Colores neutros

| Token            | Uso                                   | Claro     | Oscuro    |
| ---------------- | ------------------------------------- | --------- | --------- |
| `background`     | fondo de la aplicación (papel)        | `#f3eee3` | `#15130f` |
| `surface`        | tarjetas y paneles (hoja)             | `#fbf8f1` | `#1e1b16` |
| `border`         | líneas divisorias y bordes de tarjeta | `#e0d7c6` | `#342f27` |
| `text-primary`   | texto principal (tinta)               | `#211d17` | `#ede6d8` |
| `text-secondary` | texto de apoyo (fechas, etiquetas)    | `#6d6455` | `#a59c8c` |
| `primary`        | botón principal (tinta sobre papel)   | `#211d17` | `#ede6d8` |

## 4.2 Colores financieros semánticos

Un color siempre significa lo mismo en toda la aplicación (regla de convención, `docs/02-architecture/tech-stack.md` sección 7):

| Token      | Significado                                                      | Claro                   | Oscuro    |
| ---------- | ---------------------------------------------------------------- | ----------------------- | --------- |
| `positive` | ingresos, saldos positivos, metas cumplidas, ahorro              | `#2c6a3d` verde bosque  | `#84c495` |
| `negative` | gastos, deuda, saldos negativos, presupuestos excedidos          | `#a3392a` rojo ladrillo | `#ec8b75` |
| `warning`  | presupuestos cerca de su límite, alertas de atención             | `#94650f` ocre          | `#dcab52` |
| `neutral`  | transferencias, pagos de tarjeta (nunca son "buenos" ni "malos") | `#5c574e`               | `#b3ab9b` |

**Regla:** el color nunca es el único portador de significado (accesibilidad, sección 8). Todo estado con color también incluye texto o ícono (por ejemplo, "Excedido", no solo un tono rojo).

## 4.3 Modo oscuro

Sigue la preferencia del sistema operativo (`prefers-color-scheme`), sin interruptor dentro de la app (decisión del usuario, 7 de diciembre de 2026). Es la misma libreta en tinta cálida: mismos tokens, otros valores (tablas de 4.1 y 4.2).

---

# 5. Tipografía

Dos familias, cada una con un papel fijo (sustituye la regla anterior de una sola familia, por decisión del usuario):

- **Fraunces** (serif, `font-display`): títulos de página (`h1`), títulos de sección, la marca "Mis Finanzas" y las **cifras protagonistas** (montos de `Stat`, saldos de cuentas, indicadores grandes).
- **Geist** (sans, por defecto): todo el texto y los montos dentro de listas y tablas.
- Todo monto usa cifras tabulares (`tabular-nums`, en `CurrencyAmount`) para alinear columnas en listas y tarjetas.
- Jerarquía mínima: título de página, título de sección, cuerpo, texto de apoyo. No se introducen más de cuatro tamaños de texto por pantalla.

---

# 6. Espaciado y layout

- Escala de espaciado basada en los tokens por defecto de Tailwind (múltiplos de 4px), sin una escala propia adicional.
- Las tarjetas (`Card`) son la unidad visual repetida para cuentas, presupuestos, metas y activos: hoja (`surface`) con borde fino, esquinas de 12 px y sombra casi imperceptible.
- Contenido principal centrado con ancho máximo de 64 rem en escritorio; en móvil ocupa el ancho disponible.
- Navegación: el ítem activo lleva una marca de tinta a la izquierda (como el índice de una libreta), además de `aria-current`.

---

# 7. Iconografía

- Un solo set de iconos consistente para toda la aplicación (no se mezclan librerías de íconos).
- Cada tipo de cuenta y cada tipo de categoría puede asociarse a un ícono, pero el ícono es siempre un complemento del texto, nunca su reemplazo.

---

# 8. Accesibilidad base

Aplicable a toda pantalla de Mis Finanzas:

- Contraste suficiente entre texto y fondo, incluyendo los estados de color financiero (sección 4.2).
- Todo elemento interactivo es alcanzable por teclado.
- Los estados de error se anuncian junto al campo correspondiente, no solo mediante color.
- Los montos negativos (deuda, gastos) nunca dependen únicamente del color rojo: siempre incluyen el signo o la palabra correspondiente ("Excedido", "Pendiente").

---

# 9. Patrones de estado reutilizables

## 9.1 Carga

Indicador de carga simple (`skeleton` o spinner) mientras se resuelve una consulta al servidor. Ninguna pantalla financiera muestra datos parcialmente cargados como si fueran definitivos.

## 9.2 Vacío

Cada pantalla define su propio mensaje de estado vacío (documentado en su feature spec correspondiente de `docs/03-features/`), pero todos comparten el mismo patrón visual: un mensaje breve + una acción clara para resolverlo (por ejemplo, "Crear presupuesto").

## 9.3 Error

Mensaje comprensible + opción de reintentar cuando aplique. Nunca se muestra un mensaje técnico ni un código interno (consistente con `docs/04-api/authentication.md`, sección 3.4, formato de error).

---

# 10. Componentes financieros compartidos

Definidos como componentes reutilizables (`src/components/data-display/`, `docs/02-architecture/folder-structure.md` sección 21):

- `CurrencyAmount`: muestra un monto con su signo, color semántico y formato regional del usuario (`docs/03-features/settings.md`).
- `Percentage`: muestra un porcentaje (por ejemplo, consumo de presupuesto o avance de meta).
- `TrendIndicator`: muestra una variación (usado en futuras comparaciones; en el MVP puede no tener datos que mostrar en algunas pantallas).
- `StatusBadge`: etiqueta visual para estados (`Activo`, `Excedido`, `Pausada`, `Archivada`).

Estos componentes no contienen reglas financieras; solo presentan valores ya calculados por el servidor.

---

# 11. Documentos relacionados

- `docs/00-product/principles.md`
- `docs/02-architecture/tech-stack.md`
- `docs/05-ui/navigation.md`
- `docs/05-ui/dashboard.md`

---

# 12. Impacto en el producto

Un sistema de diseño consistente evita que cada pantalla nueva reinvente cómo se ve un monto, un estado o un mensaje vacío, y asegura que el color nunca comunique algo distinto en dos lugares de la aplicación.
