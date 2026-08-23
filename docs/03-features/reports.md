# Mis Finanzas

# Feature Specification

## Reports

**Archivo:** `docs/03-features/reports.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Reports** permite al usuario consultar su información financiera con mayor detalle y en rangos de fecha más amplios que el resumen del mes actual que ofrece el Dashboard.

> **Nota sobre alcance:** Reports no es, en sí mismo, un Bounded Context (no existe un `docs/01-domain/reports.md`). Es una vista de consulta que combina información ya propiedad de **Money** (transacciones, categorías) y, en menor medida, de **Wealth**. El análisis financiero avanzado (tendencias, comparativos entre varios meses, salud financiera) pertenece a **Insights**, definido para la Fase 2 (Analysis) del roadmap, y queda explícitamente fuera del MVP.

---

# 2. Propósito funcional

Reports permitirá al usuario:

- Consultar su historial de transacciones en cualquier rango de fechas, no solo el mes actual.
- Ver el desglose de gastos por categoría en un periodo seleccionado.
- Ver el total de ingresos y gastos de un periodo seleccionado.
- Exportar su historial de transacciones filtrado a un archivo (CSV).

---

# 3. Alcance del MVP

- Selector de rango de fechas (por defecto, el mes actual).
- Reporte de ingresos y gastos totales del rango seleccionado.
- Reporte de gastos por categoría del rango seleccionado (incluyendo subcategorías agregadas bajo su categoría raíz).
- Exportación a CSV del historial filtrado, incluyendo: fecha, descripción, categoría, cuenta, tipo, importe.

Reports reutiliza los mismos filtros y datos que Transactions (`docs/03-features/transactions.md`); su valor agregado frente a esa pantalla es el rango de fechas ampliado y la exportación.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Comparativos entre distintos periodos (por ejemplo, "este mes vs. el anterior").
- Tendencias multi-mes o multi-año.
- Indicadores de salud financiera, liquidez o endeudamiento (pertenecen a Insights).
- Reportes patrimoniales de evolución histórica del patrimonio neto.
- Exportación a PDF o Excel.
- Reportes programados o enviados por correo.
- Reportes compartidos o colaborativos.

---

# 5. Concepto

Un reporte responde a la pregunta:

> Más allá de este mes, ¿qué pasó con mi dinero en un periodo específico que yo elija?

A diferencia del Dashboard (que siempre muestra el mes actual y prioriza claridad inmediata), Reports prioriza el detalle y la posibilidad de examinar un periodo distinto o exportar la información.

---

# 6. Flujo de consulta

```text
Usuario abre Reportes
        │
        ▼
Selecciona rango de fechas (por defecto: mes actual)
        │
        ▼
Sistema consulta transacciones EXPENSE/INCOME confirmadas del rango
        │
        ▼
Calcula totales por tipo y desglose por categoría
        │
        ▼
Muestra resumen y listado detallado
        │
        ▼
(Opcional) Usuario exporta a CSV
```

---

# 7. Información mostrada

## Resumen del periodo

```text
Ingresos    $48,000
Gastos      $31,500
Ahorro      $16,500
```

## Gastos por categoría

```text
Alimentación     $5,200   27%
Transporte       $2,800   15%
Entretenimiento  $1,600    8%
```

## Detalle de transacciones

Igual que en `docs/03-features/transactions.md`, sección 9, pero sin límite al mes actual.

---

# 8. Casos de uso

## Consultar reporte por rango de fechas

Calcula totales y desglose por categoría para el rango seleccionado.

## Exportar a CSV

Genera un archivo con las transacciones que cumplen los filtros vigentes.

---

# 9. Reglas de negocio

## RN-REP-001

Los reportes utilizan únicamente transacciones en estado `CONFIRMED`.

## RN-REP-002

Las transferencias y los pagos de tarjeta nunca se cuentan como ingreso ni como gasto en el resumen del periodo (misma regla que el Dashboard, ver ADR-002 sección 17).

## RN-REP-003

El desglose por categoría agrupa las subcategorías bajo su categoría raíz para la vista de resumen, y permite expandir el detalle por subcategoría.

## RN-REP-004

La exportación a CSV respeta exactamente los mismos filtros aplicados en pantalla (rango de fechas, cuenta, categoría, tipo).

## RN-REP-005

El usuario únicamente podrá consultar y exportar su propia información financiera.

---

# 10. Validaciones

## Rango de fechas

- Fecha de inicio no puede ser posterior a la fecha de fin.
- Rango máximo exportable durante el MVP: 24 meses, para mantener tiempos de respuesta razonables.

---

# 11. Integración con Transactions

Reports consulta transacciones confirmadas mediante los mismos contratos públicos de Money que utiliza la funcionalidad Transactions; no mantiene su propia copia de los datos.

---

# 12. Integración con Categories

El desglose por categoría utiliza la jerarquía definida en Categories (`docs/03-features/categories.md`) para agrupar subcategorías bajo su categoría raíz.

---

# 13. Estados vacíos

## Sin transacciones en el rango seleccionado

```text
No encontramos movimientos en este rango de fechas.

Intenta ampliar el periodo seleccionado.
```

---

# 14. Criterios de aceptación

## CA-REP-001

El usuario puede seleccionar un rango de fechas distinto al mes actual y ver el resumen correspondiente.

## CA-REP-002

El resumen de ingresos y gastos excluye transferencias y pagos de tarjeta.

## CA-REP-003

El usuario puede exportar a CSV el historial filtrado.

## CA-REP-004

Un usuario no puede exportar ni consultar información financiera de otro usuario.

---

# 15. Rendimiento

Las consultas de reporte deberán utilizar agregaciones eficientes sobre transacciones confirmadas, evitando cargar el detalle completo cuando solo se necesitan totales.

---

# 16. Riesgos

## Confusión entre Reports y Dashboard

**Mitigación:** dejar explícito en la interfaz que Reports permite examinar cualquier periodo, mientras que el Dashboard siempre muestra el mes actual.

## Exportaciones muy grandes

**Mitigación:** limitar el rango máximo exportable (RN de validación, sección 10) durante el MVP.

---

# 17. Dependencias

Reports depende de:

- Authentication.
- Transactions (solo lectura).
- Categories (solo lectura).

Reports no depende de Budgets, Goals, Assets ni Liabilities durante el MVP.

---

# 18. Pruebas

## Unitarias

- Cálculo de totales de un rango arbitrario.
- Exclusión de transferencias y pagos de tarjeta del resumen.
- Agrupación de subcategorías bajo su categoría raíz.

## Integración

- Consultar reporte con distintos rangos de fechas.
- Exportar CSV respetando los filtros aplicados.

## End-to-End

- Seleccionar un rango de fechas distinto al mes actual y verificar el resumen.
- Exportar un CSV y verificar que su contenido coincide con lo mostrado en pantalla.

---

# 19. Decisiones funcionales

## REP-001

Reports es una vista de consulta sobre datos de Money; no es propietario de ninguna información.

## REP-002

El análisis financiero avanzado (tendencias, comparativos, salud financiera) se difiere a Insights (Fase 2 del roadmap) y no forma parte de este documento.

## REP-003

La exportación del MVP se limita a CSV.

---

# 20. Documentos relacionados

- `docs/03-features/transactions.md`
- `docs/03-features/categories.md`
- `docs/03-features/dashboard.md`
- `docs/00-product/roadmap.md`
- `docs/04-api/reports.md`
- `docs/05-ui/reports.md`

---

# 21. Impacto en el producto

Reports ofrece la vía de escape natural cuando el resumen del Dashboard no es suficiente: le da al usuario control total sobre el periodo que quiere examinar, sin convertir la aplicación en una herramienta de análisis contable complejo.
