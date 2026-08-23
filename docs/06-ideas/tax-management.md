# Mis Finanzas

# Future Idea

## Tax Management

**Archivo:** `docs/06-ideas/tax-management.md`
**Estado:** Idea (no comprometida)
**Última actualización:** 21 de agosto de 2026

---

# 1. Idea

Apoyo para la gestión fiscal del usuario: clasificación de comprobantes fiscales (CFDI), deducciones personales, cálculo estimado de impuestos.

---

# 2. Por qué no es parte del MVP

Es explícitamente una de las ideas que el prompt maestro marca como fuera del MVP (sección 36). Introduce un dominio completamente distinto (fiscal/regulatorio) con reglas propias de jurisdicción, ajeno al núcleo de finanzas personales que Mis Finanzas busca resolver primero.

---

# 3. Contexto(s) que tocaría

Un bounded context nuevo (no definido aún en `docs/01-domain/bounded-contexts.md`), probablemente `Tax`, consumiendo transacciones de Money con metadatos fiscales adicionales.

---

# 4. Qué se necesitaría antes de considerarla

- Validar que existe demanda real de esta capacidad dentro del uso personal del producto.
- Definir el alcance regulatorio (jurisdicción, tipo de comprobantes) mediante una decisión de producto explícita, no una suposición.
- Diseñar cómo los comprobantes fiscales se relacionan con transacciones ya existentes sin duplicar el modelo de Money.

---

# 5. Riesgos de introducirla prematuramente

- Complejidad regulatoria y de cumplimiento desproporcionada frente al resto del producto.
- Riesgo de que el sistema dé recomendaciones fiscales incorrectas sin la debida validación experta.

---

# 6. Documentos relacionados

- `docs/01-domain/bounded-contexts.md`
