# Mis Finanzas

# Feature Specification

## Importación CSV

**Archivo:** `docs/03-features/csv-import.md`
**Versión:** 1.0
**Estado:** Draft — redactada por el agente bajo la misma delegación explícita del usuario que las features de Fase 2 (`docs/03-features/monthly-comparison.md`, `trends.md`, `financial-health.md`, `alerts.md`). Primera funcionalidad de la **Fase 5 — Automation** del roadmap; a diferencia de las anteriores, no tiene ninguna feature hermana ya aprobada en la misma fase de la que heredar contexto, así que el alcance se definió aquí desde cero, deliberadamente acotado al caso más simple y verificable.
**Última actualización:** 23 de agosto de 2026

---

# 1. Objetivo

Reducir la captura manual de transacciones (Fase 5 del roadmap: "El usuario dedica muy poco tiempo al registro de información") permitiendo importar varias transacciones a la vez desde un archivo CSV, en vez de registrarlas una por una.

---

# 2. Alcance del MVP — decisión de alcance explícita

Para minimizar reglas de negocio nuevas, el formato aceptado es **exactamente el mismo que ya exporta Reports** (`docs/04-api/reports.md`, sección 4): `operation_date,description,category,account,type,amount,currency`. Esto crea una simetría deliberada: cualquier usuario puede exportar su historial desde Reports, editarlo externamente (por ejemplo, para capturar movimientos de un banco distinto) y volver a importarlo, sin aprender un formato nuevo.

- Solo se importan filas `type = INCOME` o `type = EXPENSE` (RN-IMP-002). `TRANSFER`, `CREDIT_CARD_PAYMENT` y `ADJUSTMENT` quedan fuera del MVP: requieren dos cuentas o semántica especial que no encaja en una fila plana de CSV sin más decisiones de diseño.
- `account` debe coincidir (sin distinguir mayúsculas/minúsculas) con el nombre de una cuenta `ACTIVE` propia del usuario; `category`, si no está vacío, debe coincidir con el nombre de una categoría propia del tipo correspondiente.
- No hay paso de vista previa: el archivo se procesa al enviarlo y el resultado (importadas / omitidas, con motivo) se muestra de inmediato — coherente con el resto del producto, que tampoco usa flujos de confirmación en dos pasos para registrar transacciones.
- Cada fila válida se registra llamando a los mismos casos de uso públicos que usan los formularios manuales (`registerIncome`/`registerExpense`) — la importación nunca crea `Transaction`/`Movement` por su cuenta (`docs/02-architecture/folder-structure.md`, sección 20: "Deberá solicitar a Money la creación de transacciones").
- Las transacciones importadas registran su origen en `notes` ("Importado desde CSV el `<fecha>`" — sección 20: "Los datos importados conservarán su origen"), visible en el detalle de la transacción.

---

# 3. Fuera de alcance

- Importar `TRANSFER`/`CREDIT_CARD_PAYMENT`/`ADJUSTMENT`.
- Detección de duplicados: importar el mismo archivo dos veces crea transacciones duplicadas. No se implementa una heurística de deduplicación en este incremento (definir qué cuenta como "la misma transacción" sin fecha+monto+descripción exactos es una decisión de producto no trivial que no se asume aquí).
- Mapeo de columnas configurable (encabezados en otro orden o con otros nombres) — el encabezado debe coincidir exactamente con el de Reports.
- Crear automáticamente cuentas o categorías que no existan — una fila cuya cuenta o categoría no coincide con una existente se omite y se reporta, nunca se crea de forma implícita.
- Cola de revisión persistente para filas ambiguas (`review-queue/` en `docs/02-architecture/folder-structure.md`, sección 20) — en este MVP, una fila ambigua simplemente no se importa y se reporta en el resumen; el usuario corrige el CSV y reimporta.

---

# 4. Reglas de negocio

## RN-IMP-001

El archivo debe tener el encabezado exacto `operation_date,description,category,account,type,amount,currency`; si no coincide, se rechaza el archivo completo antes de procesar ninguna fila.

## RN-IMP-002

Solo se procesan filas con `type = INCOME` o `type = EXPENSE`. Cualquier otro valor de `type` se omite y se reporta.

## RN-IMP-003

Una fila se omite (y se reporta con su número de fila y motivo) si: el monto no es un número válido, `account` no coincide con ninguna cuenta `ACTIVE` propia del usuario, `category` no está vacío pero no coincide con ninguna categoría propia del tipo correspondiente (`INCOME`/`EXPENSE`), o `operation_date` no tiene formato `YYYY-MM-DD`.

## RN-IMP-004

Cada fila válida se registra mediante `registerIncome`/`registerExpense` (Money, contratos públicos) — nunca escribiendo directamente en `financial_transactions`/`financial_movements`.

## RN-IMP-005

Las transacciones importadas anotan su origen en `notes`.

## RN-IMP-006

El usuario únicamente podrá importar hacia sus propias cuentas y categorías.

---

# 5. Estados

## Resultado de la importación

```text
12 transacciones importadas.
3 filas omitidas:
  Fila 4: cuenta "Efectivo" no encontrada.
  Fila 9: monto inválido ("abc").
  Fila 11: tipo "TRANSFER" no soportado.
```

## Archivo con encabezado inválido

```text
El archivo no tiene el formato esperado. Usa el mismo formato que exporta Reportes.
```

---

# 6. Criterios de aceptación

## CA-IMP-001

El usuario puede subir un CSV con el formato de Reports y ver cuántas transacciones se importaron.

## CA-IMP-002

Una fila con una cuenta o categoría que no existe se omite y se reporta con el motivo, sin interrumpir la importación de las demás filas válidas.

## CA-IMP-003

Un archivo con encabezado inválido se rechaza por completo antes de crear ninguna transacción.

## CA-IMP-004

Un usuario no puede importar hacia cuentas o categorías de otro usuario (estructuralmente cierto: el matching de cuenta/categoría solo busca entre las propias del usuario autenticado).

---

# 7. Documentos relacionados

- `docs/04-api/reports.md` (formato CSV de origen)
- `docs/03-features/transactions.md` (`registerIncome`/`registerExpense`)
- `docs/00-product/roadmap.md` (Fase 5)

---

# 8. Impacto en el producto

Importación CSV es la primera funcionalidad de Automation: no reduce la fricción de captura inicial (el usuario sigue necesitando un archivo ya estructurado), pero abre la puerta a exportar de Reports, editar externamente y reimportar, y sienta el precedente de que todo dato importado pasa por los mismos casos de uso que un registro manual.
