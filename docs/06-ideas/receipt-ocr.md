# Mis Finanzas

# Future Idea

## Receipt OCR

**Archivo:** `docs/06-ideas/receipt-ocr.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Permitir al usuario fotografiar un ticket y que el sistema extraiga automáticamente monto, fecha, comercio y categoría sugerida, reduciendo la captura manual (Fase 5 — Automation, `docs/00-product/roadmap.md`).

---

# 2. Por qué no es parte del MVP

Requiere `Supabase Storage` para archivos (marcado como no obligatorio para el primer incremento en `docs/02-architecture/tech-stack.md`, sección 13) y un servicio de OCR/IA para interpretar imágenes, ninguno de los cuales tiene aún una necesidad validada.

---

# 3. Contexto(s) que tocaría

**Automation** (`Receipt`, `ImportedRecord` ya esbozados en `docs/01-domain/bounded-contexts.md`, sección 9), entregando una transacción candidata a **Money** para su confirmación.

---

# 4. Qué se necesitaría antes de considerarla

- Habilitar Supabase Storage con políticas de acceso privadas.
- Seleccionar un proveedor de OCR/IA y validar su precisión con tickets reales en español/México.
- Un flujo de revisión donde el usuario confirme o corrija los datos extraídos antes de que se conviertan en una transacción confirmada (nunca automático, ver reglas de Automation en `bounded-contexts.md`).

---

# 5. Riesgos de introducirla prematuramente

- Datos extraídos incorrectamente que se confirmen sin revisión adecuada.
- Costo de almacenamiento y de servicios de IA sin una necesidad de volumen que lo justifique.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
- `docs/02-architecture/tech-stack.md`
