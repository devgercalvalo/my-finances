# Mis Finanzas

# Future Idea

## Investment Tracking

**Archivo:** `docs/06-ideas/investment-tracking.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Administración detallada de posiciones de inversión: cantidad de títulos, costo promedio, valor de mercado actual, rendimiento realizado y no realizado, por instrumento (Fase 4 — Wealth, `docs/00-product/roadmap.md`).

---

# 2. Por qué no es parte del MVP

El MVP solo contempla `INVESTMENT_ACCOUNT` (una cuenta genérica en Money) e, incidentalmente, activos tipo `INVESTMENT` en Wealth con valuaciones simples. `docs/01-domain/bounded-contexts.md` (sección 7) ya define `InvestmentPosition` como concepto previsto, pero fuera del alcance inicial.

---

# 3. Contexto(s) que tocaría

**Wealth**, mediante los conceptos `InvestmentPosition`, `Instrument`, `Portfolio` y `Return` ya esbozados en `docs/01-domain/bounded-contexts.md` (sección 7).

---

# 4. Qué se necesitaría antes de considerarla

- Assets y Liabilities estables, con el cálculo de patrimonio neto ya validado.
- Decidir cómo evitar duplicar una cuenta de inversión entre Money y Wealth (`docs/01-domain/bounded-contexts.md`, sección 17, decisión pendiente explícita).
- Una fuente de precios de mercado (manual o mediante un proveedor externo) para valuar posiciones.

---

# 5. Riesgos de introducirla prematuramente

- Duplicar el mismo dinero como cuenta de inversión (Money) y como activo de inversión (Wealth) simultáneamente.
- Complejidad de cálculo de rendimiento (realizado vs. no realizado) sin un modelo de costos claro.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/03-features/assets.md`
- `docs/03-features/liabilities.md`
