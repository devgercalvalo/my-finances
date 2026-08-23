# Mis Finanzas

# UI Specification

## Design System

**Archivo:** `docs/05-ui/design-system.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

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

## 4.1 Colores neutros

```text
background       fondo de la aplicación
surface           fondo de tarjetas y paneles
border            líneas divisorias y bordes de tarjeta
text-primary      texto principal
text-secondary    texto de apoyo (fechas, etiquetas)
```

## 4.2 Colores financieros semánticos

Un color siempre significa lo mismo en toda la aplicación (regla de convención, `docs/02-architecture/tech-stack.md` sección 7):

```text
positive   ingresos, saldos positivos, metas cumplidas, ahorro
negative   gastos, deuda, saldos negativos, presupuestos excedidos
warning    presupuestos cerca de su límite, alertas de atención
neutral    transferencias, pagos de tarjeta (nunca son "buenos" ni "malos")
```

**Regla:** el color nunca es el único portador de significado (accesibilidad, sección 8). Todo estado con color también incluye texto o ícono (por ejemplo, "Excedido", no solo un tono rojo).

## 4.3 Modo oscuro

No forma parte de una decisión tomada para el MVP. Se documenta como pendiente: si se incorpora, deberá definirse mediante una actualización a este documento antes de implementarse, no de forma ad hoc pantalla por pantalla.

---

# 5. Tipografía

- Una sola familia tipográfica para toda la aplicación, con buena legibilidad numérica (los montos son el contenido más importante de casi cualquier pantalla).
- Los montos monetarios utilizan una variante tabular/monoespaciada para alinear cifras en listas y tarjetas.
- Jerarquía mínima: título de página, título de sección, cuerpo, texto de apoyo. No se introducen más de cuatro tamaños de texto por pantalla.

---

# 6. Espaciado y layout

- Escala de espaciado basada en los tokens por defecto de Tailwind (múltiplos de 4px), sin una escala propia adicional.
- Contenido principal limitado a un ancho máximo legible en escritorio; en móvil ocupa el ancho disponible.
- Las tarjetas (`Card` de shadcn/ui) son la unidad visual repetida para cuentas, presupuestos, metas y activos.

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
