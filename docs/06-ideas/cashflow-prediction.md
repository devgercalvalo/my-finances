# Mis Finanzas

# Future Idea

## Cashflow Prediction

**Archivo:** `docs/06-ideas/cashflow-prediction.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Proyectar el flujo de efectivo futuro del usuario (por ejemplo, "¿tendré suficiente saldo el día 28 para pagar la renta?") a partir de patrones históricos de ingresos y gastos, incluyendo transacciones recurrentes conocidas.

---

# 2. Por qué no es parte del MVP

Depende de tener resuelto **Recurring Transactions** (`docs/06-ideas/recurring-transactions.md`) y de contar con suficiente historial confiable de ingresos y gastos por categoría. Ninguno de los dos existe todavía en el MVP.

---

# 3. Contexto(s) que tocaría

**Insights**, mediante los conceptos `Trend`, `SpendingPattern` y `Projection` ya esbozados en `docs/01-domain/bounded-contexts.md` (secciones 6 y 8).

---

# 4. Qué se necesitaría antes de considerarla

- Historial suficiente de transacciones confirmadas por usuario (varios meses consecutivos).
- Recurring Transactions resuelto, o un mecanismo alternativo de detección de patrones.
- Dejar explícito, en la interfaz, que toda proyección es una estimación basada en supuestos visibles, no una garantía (regla de Planning en `bounded-contexts.md`: "las proyecciones deben mostrar sus supuestos").

---

# 5. Riesgos de introducirla prematuramente

- Proyecciones poco confiables con historial insuficiente, dañando la confianza del usuario en el producto.
- Confundir una estimación con un hecho si la interfaz no distingue claramente ambos (principio 13, honestidad financiera).

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/06-ideas/recurring-transactions.md`
- `docs/06-ideas/financial-score.md`
