# Mis Finanzas

# Future Idea

## AI Assistant

**Archivo:** `docs/06-ideas/ai-assistant.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Un asistente conversacional que responda preguntas financieras en lenguaje natural ("¿en qué gasté más este mes?", "¿puedo comprar un auto de $400,000?") y genere simulaciones y explicaciones (Fase 6 — Intelligence, `docs/00-product/roadmap.md`).

---

# 2. Por qué no es parte del MVP

El principio del producto es claro: no introducir IA para resolver problemas que pueden resolverse con reglas deterministas (sección 24 del prompt maestro). Mientras Insights pueda responder con reglas simples, un asistente conversacional añadiría complejidad y costo sin un beneficio proporcional.

---

# 3. Contexto(s) que tocaría

Principalmente **Insights**; eventualmente un contexto propio `Financial Assistant` (`docs/01-domain/bounded-contexts.md`, sección 10), separado de Insights solo cuando su complejidad lo justifique.

---

# 4. Qué se necesitaría antes de considerarla

- Insights básico ya funcionando con reglas deterministas y suficiente historial de datos por usuario.
- Un modelo de costos aceptable para llamadas a un proveedor de IA en un proyecto de uso personal.
- Garantías claras de que las recomendaciones son explicables (principio 10, `docs/00-product/principles.md`: "la IA propone, el usuario decide").

---

# 5. Riesgos de introducirla prematuramente

- Recomendaciones no verificables o alucinadas sobre datos financieros reales.
- Costo recurrente de un proveedor de IA sin base de usuarios que lo justifique.
- Desviar esfuerzo del núcleo Money/Planning/Wealth, que aún no está completo.

---

# 6. Documentos relacionados

- `docs/00-product/roadmap.md`
- `docs/01-domain/bounded-contexts.md`
- `docs/00-product/principles.md`
