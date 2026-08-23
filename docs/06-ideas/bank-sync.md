# Mis Finanzas

# Future Idea

## Bank Sync

**Archivo:** `docs/06-ideas/bank-sync.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Sincronización automática de movimientos bancarios, evitando la captura manual de transacciones (Fase 5 — Automation, `docs/00-product/roadmap.md`).

---

# 2. Por qué no es parte del MVP

Requiere integrarse con un proveedor de agregación bancaria (con costo recurrente y complejidad de cumplimiento), y depende de que el modelo `Transaction`/`Movement` (ADR-002) esté validado con datos capturados manualmente antes de automatizar su origen.

---

# 3. Contexto(s) que tocaría

**Automation** (propietario del proceso de importación y conciliación) enviando datos validados a **Money**, nunca creando movimientos directamente (`docs/01-domain/bounded-contexts.md`, sección 9).

---

# 4. Qué se necesitaría antes de considerarla

- Money estable en producción con captura manual funcionando correctamente.
- Selección de un proveedor de agregación bancaria compatible con instituciones mexicanas.
- Diseño de conciliación y detección de duplicados (`docs/01-domain/bounded-contexts.md`, reglas de Automation).
- Un ADR específico, dado el impacto en seguridad y en el modelo de datos.

---

# 5. Riesgos de introducirla prematuramente

- Duplicidad de movimientos si la conciliación no está bien diseñada.
- Dependencia fuerte de un proveedor externo antes de validar el modelo financiero base.
- Costos no justificados para un proyecto de uso personal en sus primeras etapas.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/02-architecture/decisions/ADR-002-transaction-model.md`
- `docs/00-product/roadmap.md`
