# Mis Finanzas

# Future Idea

## Financial Score

**Archivo:** `docs/06-ideas/financial-score.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Un indicador compuesto único ("salud financiera") que resuma en un solo número o categoría (por ejemplo, "Buena", "Regular", "En riesgo") la situación financiera del usuario, combinando liquidez, endeudamiento, capacidad de ahorro y patrimonio.

Este concepto ya está previsto conceptualmente en `docs/00-product/glossary.md` ("Salud Financiera") y en `docs/01-domain/bounded-contexts.md` (`FinancialHealth`, `FinancialHealthScore`, contexto Insights), como parte de la Fase 2 (Analysis) del roadmap.

---

# 2. Por qué no es parte del MVP

Un score compuesto requiere que sus componentes individuales (liquidez, endeudamiento, capacidad de ahorro) ya se calculen de forma confiable en el Dashboard y los Reportes, cosa que apenas se está construyendo en el MVP.

---

# 3. Contexto(s) que tocaría

**Insights**, consumiendo datos de Money, Planning y Wealth sin ser propietario de ninguno (`docs/01-domain/bounded-contexts.md`, sección 8).

---

# 4. Qué se necesitaría antes de considerarla

- Indicadores individuales (liquidez, endeudamiento, capacidad de ahorro) ya expuestos y validados por separado, por ejemplo en Reports.
- Una fórmula explícita y explicable (principio 5, `docs/00-product/principles.md`: "todo debe poder explicarse") — nunca una "caja negra".
- Suficiente historial por usuario para que el score tenga sentido mes a mes.

---

# 5. Riesgos de introducirla prematuramente

- Un número único sin sus componentes visibles puede generar desconfianza si el usuario no entiende cómo se calculó (regla explícita de RN de Insights en `bounded-contexts.md`: "la salud financiera no debe depender de una fórmula oculta").
- Riesgo de que el score se perciba como un juicio de valor simplista sobre decisiones financieras personales.

---

# 6. Documentos relacionados

- `docs/00-product/glossary.md`
- `docs/01-domain/bounded-contexts.md`
- `docs/03-features/reports.md`
