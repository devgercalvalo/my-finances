# Mis Finanzas

# Future Idea

## Mobile App

**Archivo:** `docs/06-ideas/mobile-app.md`
**Estado:** Idea (no comprometida) — la variante PWA ya se adoptó: ver `docs/02-architecture/decisions/ADR-003-pwa.md`. Una app nativa sigue siendo idea.
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Una aplicación móvil nativa (o empaquetada) que consuma la misma información financiera que la aplicación web, facilitando el registro rápido de gastos desde el teléfono.

---

# 2. Por qué no es parte del MVP

El MVP es una aplicación web (Next.js) de uso personal (sección 2 del prompt maestro). Una app móvil nativa introduce una segunda superficie de cliente, con su propio ciclo de release, antes de que exista una API estable que la sostenga.

---

# 3. Contexto(s) que tocaría

Ningún bounded context nuevo: consumiría los mismos casos de uso de Money, Planning, Wealth e Insights a través de la API REST ya diseñada en `docs/04-api/` (pensada, desde su diseño, para poder servir a "un futuro cliente móvil" — ver por ejemplo `docs/04-api/authentication.md`, sección 5.2, y `docs/04-api/dashboard.md`, sección 9).

---

# 4. Qué se necesitaría antes de considerarla

- La API de `docs/04-api/` ya validada en producción por la aplicación web (mismo contrato, un solo consumidor primero).
- Autenticación compatible con un cliente móvil (Supabase Auth ya soporta este caso, pero requiere validarse explícitamente).
- Decidir el enfoque técnico (nativo, React Native, o una PWA sobre la misma aplicación Next.js) mediante una decisión de arquitectura explícita cuando llegue el momento.

---

# 5. Riesgos de introducirla prematuramente

- Mantener dos superficies de cliente (web + móvil) antes de que el núcleo financiero esté validado duplica el costo de cualquier cambio de contrato.
- Los endpoints de `04-api/` fueron diseñados pensando en este escenario, pero no han sido probados por un consumidor real distinto a la propia aplicación web.

---

# 6. Documentos relacionados

- `docs/04-api/authentication.md`
- `docs/04-api/dashboard.md`
- `docs/02-architecture/tech-stack.md`
