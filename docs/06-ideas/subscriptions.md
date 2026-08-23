# Mis Finanzas

# Future Idea

## Subscriptions

**Archivo:** `docs/06-ideas/subscriptions.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Una vista dedicada a identificar y administrar suscripciones recurrentes (streaming, software, membresías), ayudando al usuario a detectar gastos hormiga y suscripciones olvidadas.

---

# 2. Por qué no es parte del MVP

Depende directamente de que existan **Recurring Transactions** (`docs/06-ideas/recurring-transactions.md`) o, al menos, de un historial suficiente de transacciones para detectar patrones de recurrencia por categoría/descripción. Ninguno de los dos existe todavía.

---

# 3. Contexto(s) que tocaría

Principalmente una vista de **Insights** sobre datos de **Money** (detección de patrones), apoyada eventualmente en el contexto de operaciones recurrentes de Automation.

---

# 4. Qué se necesitaría antes de considerarla

- Recurring Transactions resuelto (o, alternativamente, detección heurística sobre el historial existente).
- Suficiente volumen de transacciones reales para que la detección de patrones tenga sentido.

---

# 5. Riesgos de introducirla prematuramente

- Falsos positivos al "adivinar" qué es una suscripción sin datos suficientes.
- Complejidad añadida sin resolver primero el modelo de recurrencia subyacente.

---

# 6. Documentos relacionados

- `docs/06-ideas/recurring-transactions.md`
- `docs/01-domain/transactions.md`
