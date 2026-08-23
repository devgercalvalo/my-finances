# Mis Finanzas

# Future Idea

## Family Accounts

**Archivo:** `docs/06-ideas/family-accounts.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Permitir que varias personas (pareja, familia) compartan visibilidad o control sobre parte de su información financiera: cuentas compartidas, gastos compartidos, presupuestos familiares.

---

# 2. Por qué no es parte del MVP

Mis Finanzas es, deliberadamente, una aplicación de uso individual en su primera etapa (sección 2 del prompt maestro). Identity (`docs/01-domain/bounded-contexts.md`, sección 4) aísla completamente la información por usuario; introducir finanzas compartidas ahora significaría rediseñar ese aislamiento antes de validarlo a nivel individual.

---

# 3. Contexto(s) que tocaría

Un nuevo bounded context, `Shared Finance` (ya esbozado como extensión futura en `docs/01-domain/bounded-contexts.md`, sección 10), con conceptos como `Household`, `SharedAccount`, `SharedExpense`, `Ownership` y `Settlement`.

---

# 4. Qué se necesitaría antes de considerarla

- Identity, Money y Planning completamente estables para un solo usuario.
- Un modelo explícito de permisos y visibilidad compartida (quién ve qué, quién puede modificar qué).
- Decidir cómo se reconcilian aportaciones y gastos entre varios miembros sin romper el modelo de propiedad única de Transaction/Movement (ADR-002).

---

# 5. Riesgos de introducirla prematuramente

- Complejidad de autorización multiplicada (ya no basta con "el usuario dueño del dato").
- Romper el supuesto actual, presente en toda la base de datos y el dominio, de que cada registro pertenece a un único usuario.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/02-architecture/database.md`
