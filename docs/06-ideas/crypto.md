# Mis Finanzas

# Future Idea

## Crypto

**Archivo:** `docs/06-ideas/crypto.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Registrar tenencias de criptomonedas como parte del patrimonio del usuario, con valuación de mercado en tiempo real o periódica.

---

# 2. Por qué no es parte del MVP

Marcada explícitamente como fuera del MVP (sección 36 del prompt maestro). Introduce volatilidad de precio en tiempo real, múltiples fuentes de valuación y consideraciones de moneda que el modelo actual de Wealth no contempla todavía.

---

# 3. Contexto(s) que tocaría

Podría modelarse inicialmente como un `Asset` de tipo nuevo (por ejemplo, `CRYPTO`) dentro de **Wealth**, reutilizando el mecanismo de valuaciones ya existente (`docs/01-domain/assets.md`), en vez de crear un contexto separado.

---

# 4. Qué se necesitaría antes de considerarla

- Investment Tracking (`docs/06-ideas/investment-tracking.md`) resuelto, dado que comparte varios de los mismos problemas (valuación, rendimiento).
- Decidir la fuente de precios (manual vs. proveedor de mercado) y la frecuencia de actualización.
- Aclarar si amerita un tipo de activo nuevo o si basta con `INVESTMENT` genérico.

---

# 5. Riesgos de introducirla prematuramente

- Alta volatilidad puede generar variaciones patrimoniales confusas si el usuario no entiende la fuente y frecuencia de la valuación.
- Complejidad regulatoria/contable variable según jurisdicción.

---

# 6. Documentos relacionados

- `docs/01-domain/assets.md`
- `docs/06-ideas/investment-tracking.md`
