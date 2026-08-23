# Mis Finanzas

# Feature Specification

## Reglas de categorización automática

**Archivo:** `docs/03-features/categorization-rules.md`
**Versión:** 1.0
**Estado:** Draft — redactada por el agente bajo la misma delegación explícita del usuario que el resto de features sin doc previa construidas en este desarrollo (ver `docs/03-features/csv-import.md` para la nota completa). Segunda pieza de la Fase 5 del roadmap ("Reglas automáticas" / "Clasificación inteligente").
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

Reducir la captura manual (Fase 5: "El usuario dedica muy poco tiempo al registro de información") dejando que el usuario enseñe al sistema a categorizar automáticamente movimientos recurrentes por su descripción — por ejemplo, "todo lo que diga 'Uber' es Transporte".

---

# 2. Alcance del MVP — decisión de alcance explícita

Para evitar inventar un motor de clasificación complejo ("Clasificación inteligente" del roadmap podría sugerir aprendizaje automático; no se asume eso aquí), el MVP usa la regla más simple y predecible posible:

- Una regla es: **si la descripción contiene el texto `X` (sin distinguir mayúsculas/minúsculas), asignar la categoría `Y`.**
- La categoría de la regla ya define si aplica a ingresos o gastos (una regla con una categoría `EXPENSE` solo puede aplicarse a movimientos `EXPENSE`) — no existe un campo de tipo separado en la regla.
- **Dónde se aplican las reglas en este incremento**: únicamente en Importación CSV (`docs/03-features/csv-import.md`), cuando una fila no trae categoría. Los formularios manuales de Transactions (`/transactions/new/*`) no sugieren categoría automáticamente en este MVP — hacerlo requeriría JavaScript de cliente para reaccionar a cambios en el campo de descripción, algo que el resto del producto evita deliberadamente (`AGENTS.md`: formularios GET/Server Actions sin JS de cliente).
- Si varias reglas coinciden con la misma descripción, gana la creada primero (orden determinista, sin noción de "especificidad").
- CRUD simple: crear, listar y eliminar reglas. Sin edición (eliminar y volver a crear cumple el mismo propósito con menos superficie).

---

# 3. Fuera de alcance

- Aplicar reglas a los formularios manuales de Transactions.
- Aplicar reglas retroactivamente a transacciones ya existentes.
- Reglas basadas en monto, cuenta o cualquier campo distinto a la descripción.
- Edición de una regla existente (se elimina y se crea de nuevo).
- Sugerencias "inteligentes" (aprendizaje automático, similitud difusa) — coincidencia de texto exacta (substring) únicamente.

---

# 4. Reglas de negocio

## RN-CAT-RULE-001

Una regla pertenece a una categoría específica; su "tipo" (INCOME/EXPENSE) es el de esa categoría.

## RN-CAT-RULE-002

Al importar una fila de CSV sin categoría (`docs/03-features/csv-import.md`, RN-IMP-003), se busca la primera regla del usuario (por fecha de creación) cuya categoría sea del tipo de la fila y cuyo texto aparezca (sin distinguir mayúsculas/minúsculas) dentro de la descripción de la fila. Si hay coincidencia, se usa esa categoría; si no, la fila se importa sin categoría (igual que hoy).

## RN-CAT-RULE-003

El usuario únicamente podrá crear, ver y eliminar sus propias reglas, y solo puede usar categorías propias.

---

# 5. Criterios de aceptación

## CA-CAT-RULE-001

El usuario puede crear una regla (texto + categoría) y verla en su lista de reglas.

## CA-CAT-RULE-002

Al importar un CSV con una fila sin categoría cuya descripción coincide con una regla, la fila se importa con la categoría de esa regla.

## CA-CAT-RULE-003

El usuario puede eliminar una regla; después de eliminarla, deja de aplicarse en importaciones futuras.

---

# 6. Documentos relacionados

- `docs/03-features/csv-import.md`
- `docs/03-features/categories.md`
- `docs/00-product/roadmap.md` (Fase 5)

---

# 7. Impacto en el producto

Reglas de categorización es la primera funcionalidad del producto que "aprende" una preferencia del usuario y la reaplica automáticamente, sentando un precedente simple y auditable (texto exacto, no una caja negra) antes de considerar clasificación basada en IA en la Fase 6.
