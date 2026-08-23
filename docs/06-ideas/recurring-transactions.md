# Mis Finanzas

# Future Idea

## Recurring Transactions

**Archivo:** `docs/06-ideas/recurring-transactions.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Registrar automáticamente transacciones que se repiten en un patrón conocido (renta, nómina, suscripciones) sin que el usuario las capture cada vez.

---

# 2. Por qué no es parte del MVP

`docs/01-domain/bounded-contexts.md` (sección 17, "Decisiones pendientes") deja explícitamente sin resolver si las operaciones recurrentes pertenecen a Money, Planning o Automation. No debe implementarse hasta que exista esa decisión.

---

# 3. Contexto(s) que tocaría

Probablemente **Automation** (`RecurringTransaction` como concepto ya esbozado en `docs/01-domain/bounded-contexts.md`, sección 9), generando transacciones candidatas que Money valida y confirma — nunca creando movimientos directamente.

---

# 4. Qué se necesitaría antes de considerarla

- Resolver la decisión pendiente sobre el contexto propietario (Money, Planning o Automation).
- Un flujo claro de confirmación/edición antes de que una transacción recurrente se registre como confirmada, para no violar RN-TXN-010 (una transacción confirmada nunca se edita).
- Definir qué ocurre si el usuario modifica o cancela una recurrencia después de varias ejecuciones.

---

# 5. Riesgos de introducirla prematuramente

- Transacciones fantasma si el patrón de recurrencia no coincide con la realidad (por ejemplo, un cargo que cambió de monto).
- Confusión entre "transacción recurrente propuesta" y "transacción confirmada", si no se separan claramente los estados.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/01-domain/transactions.md`
- `docs/06-ideas/subscriptions.md`
