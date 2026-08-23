# Manual de Usuario — Mis Finanzas

Guía práctica de cómo usar la aplicación. Si buscas documentación técnica (arquitectura, reglas de negocio, cómo levantar el proyecto), revisa [`README.md`](./README.md) y la carpeta [`docs/`](./docs).

## Índice

1. [Primeros pasos](#1-primeros-pasos)
2. [Cuentas](#2-cuentas)
3. [Categorías](#3-categorías)
4. [Movimientos](#4-movimientos)
5. [Flujo de efectivo](#5-flujo-de-efectivo)
6. [Importar movimientos desde un CSV](#6-importar-movimientos-desde-un-csv)
7. [Reglas de categorización automática](#7-reglas-de-categorización-automática)
8. [Dashboard](#8-dashboard)
9. [Reportes](#9-reportes)
10. [Comparativo mensual](#10-comparativo-mensual)
11. [Tendencias](#11-tendencias)
12. [Salud financiera](#12-salud-financiera)
13. [Alertas](#13-alertas)
14. [Presupuestos](#14-presupuestos)
15. [Metas](#15-metas)
16. [Patrimonio](#16-patrimonio)
17. [Preguntas frecuentes](#17-preguntas-frecuentes)

---

## 1. Primeros pasos

**No hay pantalla pública de registro.** Mis Finanzas está pensado para uso personal, así que tu usuario se crea una sola vez desde Supabase Studio o la API de administración (ver `README.md` si tú mismo administras el proyecto). Una vez que tengas correo y contraseña:

1. Entra a `/login` e inicia sesión.
2. Si intentas entrar a cualquier pantalla sin haber iniciado sesión, te regresará automáticamente a `/login`.
3. El menú lateral izquierdo es tu punto de partida para todo: Dashboard, Cuentas, Movimientos, Presupuestos, Metas, Patrimonio, Reportes, Comparativo, Tendencias, Salud financiera, Alertas y Configuración.
4. Arriba a la derecha siempre verás tu correo y el botón **Cerrar sesión**.

---

## 2. Cuentas

`Cuentas` en el menú lateral.

Una cuenta representa cualquier lugar donde tienes dinero: banco, efectivo, wallet digital, cuenta de ahorro, cuenta de inversión, o una **tarjeta de crédito** (las tarjetas se manejan como un tipo más de cuenta, no aparte).

- **Crear una cuenta**: botón "+ Cuenta". Indica nombre, tipo (Cuenta bancaria, Efectivo, Wallet digital, Cuenta de ahorro, Cuenta de inversión o Tarjeta de crédito), moneda e institución (opcional).
- **Saldo**: nunca lo capturas a mano — se calcula solo, sumando todos tus movimientos confirmados. Una cuenta nueva siempre empieza en $0.00 hasta que registres tu primer movimiento.
- **Editar**: cambia nombre, institución o descripción desde el detalle de la cuenta.
- **Archivar**: oculta la cuenta de tu día a día sin borrar su historial. Puedes archivar y reactivar cuando quieras.

---

## 3. Categorías

`Configuración → Administrar categorías` (`/settings/categories`).

Las categorías clasifican tus ingresos y gastos (por ejemplo, "Alimentación", y dentro de ella "Restaurantes" y "Súper"). Tienen como máximo **dos niveles**: una categoría raíz y, opcionalmente, subcategorías dentro de ella.

- **Crear**: primero crea la categoría raíz (elige si es de tipo Ingreso o Gasto), luego crea subcategorías dentro de ella si las necesitas.
- **Editar** nombre, ícono o color.
- **Desactivar/reactivar**: una categoría desactivada deja de estar disponible para movimientos nuevos, pero el historial que ya la usaba no se pierde.
- **Reordenar**: usa las flechas ↑/↓ para mover una categoría dentro de su mismo nivel.

---

## 4. Movimientos

`Movimientos` en el menú lateral (`/transactions`). Aquí vive el historial completo y desde aquí registras todo lo que le pasa a tu dinero.

Botones arriba a la derecha:

| Botón                     | Para qué                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------- |
| **+ Ingreso**             | Dinero que entra a una cuenta (salario, un pago que recibiste, etc.).                                     |
| **+ Gasto**               | Dinero que sale de una cuenta, incluyendo compras con tarjeta de crédito.                                 |
| **Más ⋯ → Transferir**    | Mover dinero entre dos cuentas tuyas.                                                                     |
| **Más ⋯ → Pagar tarjeta** | Pagar el saldo de una tarjeta de crédito desde otra cuenta.                                               |
| **Más ⋯ → Ajustar saldo** | Corregir el saldo de una cuenta cuando no cuadra con la realidad (por ejemplo, al empezar a usar la app). |
| **Más ⋯ → Importar CSV**  | Ver [sección 6](#6-importar-movimientos-desde-un-csv).                                                    |

**Historial y filtros**: puedes filtrar por fecha, cuenta, categoría, tipo, estado o buscar por descripción.

**Revertir un movimiento**: entra al detalle de cualquier movimiento (haz clic en él) y usa el botón para revertirlo. Nunca se edita ni se borra un movimiento — se crea uno nuevo, exactamente opuesto, y ambos quedan enlazados y visibles en tu historial para que siempre puedas ver qué pasó.

---

## 5. Flujo de efectivo

Desde el detalle de cualquier cuenta (`/accounts/[cuenta]`), enlace **"Ver flujo de efectivo →"**.

Es un estado de cuenta tipo chequera: cada movimiento de esa cuenta, uno por uno, junto con **el saldo que quedó justo después de ese movimiento**. Útil para reconstruir "¿cómo llegué a tener este saldo?" en vez de solo ver el número final.

Puedes acotar el rango de fechas con los campos "Desde"/"Hasta"; el saldo mostrado siempre es el real de la cuenta en ese momento, aunque el movimiento anterior quede fuera del rango que elegiste.

---

## 6. Importar movimientos desde un CSV

`Movimientos → Más ⋯ → Importar CSV` (`/transactions/import`).

Si ya exportaste un reporte desde [Reportes](#9-reportes), puedes editarlo (por ejemplo, agregar movimientos de otro banco) y volver a subirlo aquí para crearlos todos de golpe.

- El archivo debe tener exactamente este encabezado: `operation_date,description,category,account,type,amount,currency`.
- Solo se importan filas de tipo `INCOME` (ingreso) o `EXPENSE` (gasto) — transferencias, pagos de tarjeta y ajustes no se pueden importar por CSV, regístralos manualmente.
- La columna `account` debe coincidir con el nombre de una cuenta tuya, y `category` (si la llenas) con el nombre de una categoría tuya del tipo correcto.
- Si dejas `category` vacía, el sistema intentará asignar una categoría automáticamente usando tus [reglas de categorización](#7-reglas-de-categorización-automática).
- Al subir el archivo verás de inmediato cuántas filas se importaron y, si alguna fila falló (cuenta o categoría que no existe, monto inválido, etc.), el motivo exacto por fila — el resto de las filas válidas sí se importan.

---

## 7. Reglas de categorización automática

`Configuración → Reglas de categorización automática` (`/settings/rules`).

Enséñale a la app a categorizar sola: "si la descripción contiene _Uber_, asigna la categoría _Transporte_". Estas reglas se aplican automáticamente **solo al importar un CSV** (sección 6) cuando una fila no trae categoría — no afectan los formularios manuales de Movimientos.

- **Crear una regla**: escribe el texto a buscar (no distingue mayúsculas/minúsculas) y elige la categoría.
- **Eliminar**: quita la regla de la lista; deja de aplicarse en importaciones futuras (no hay edición — si quieres cambiarla, elimínala y crea una nueva).

---

## 8. Dashboard

`Dashboard` en el menú lateral — tu pantalla de inicio (`/dashboard`).

De un vistazo, del mes actual:

- **Resumen del mes**: ingresos, gastos y ahorro.
- **Estado financiero**: balance disponible, patrimonio neto y deuda total.
- **Mis cuentas**: saldo de cada una.
- **Gastos por categoría**: en qué se te fue el dinero.
- **Presupuestos** y **Metas** activas, con su avance.
- **Últimos movimientos**.
- **Accesos rápidos** para registrar algo sin buscar el menú.

---

## 9. Reportes

`Reportes` en el menú lateral (`/reports`).

A diferencia del Dashboard (siempre el mes actual), aquí eliges **cualquier rango de fechas**.

- Presets rápidos: "Este mes", "Mes anterior", "Este año", o elige tus propias fechas.
- Filtra por cuenta, categoría o tipo de movimiento.
- Verás el resumen del periodo, el desglose de gastos por categoría (haz clic en una categoría con subcategorías para expandirla) y el detalle completo de movimientos.
- **Exportar CSV**: descarga exactamente lo que ves en pantalla, respetando tus filtros — este archivo es el que puedes reutilizar en [Importar CSV](#6-importar-movimientos-desde-un-csv).

---

## 10. Comparativo mensual

`Comparativo` en el menú lateral (`/monthly-comparison`).

Responde "¿este mes estoy mejor o peor que el mes pasado?": ingresos, gastos y ahorro del mes que elijas, lado a lado con el mes calendario anterior, con la variación porcentual. También verás qué categorías subieron o bajaron más. Si no hay datos del mes anterior para comparar, verás "Sin dato" en vez de un porcentaje inventado.

---

## 11. Tendencias

`Tendencias` en el menú lateral (`/trends`).

Elige ver 6, 12 o 24 meses hacia atrás desde el mes que quieras, y verás tus ingresos y gastos en barras, más una tabla con las cifras exactas de cada mes — para notar patrones que un solo mes no muestra.

---

## 12. Salud financiera

`Salud financiera` en el menú lateral (`/financial-health`).

Dos indicadores, calculados con tu actividad de los últimos 3 meses:

- **Fondo de emergencia**: cuántos meses de gasto podrías cubrir con tu saldo líquido actual si dejaras de tener ingresos. Se clasifica como Crítico, Bajo, Adecuado o Sólido.
- **Endeudamiento**: cuántos meses de tu ingreso tomaría saldar toda tu deuda actual (tarjetas + pasivos). Se clasifica como Sin deuda, Bajo, Moderado o Alto.

Si no tienes suficiente historial, verás "sin datos" en vez de un número poco confiable.

---

## 13. Alertas

`Alertas` en el menú lateral (`/alerts`).

Junta en un solo lugar lo que necesita tu atención ahora mismo: presupuestos cerca de su límite o excedidos, y un fondo de emergencia bajo/crítico o un endeudamiento alto (los mismos indicadores de la sección anterior). Sin nada pendiente, verás "Todo en orden" — las críticas siempre aparecen antes que las advertencias.

---

## 14. Presupuestos

`Presupuestos` en el menú lateral (`/budgets`).

Ponle un límite mensual de gasto a una o varias categorías.

- **Crear**: nombre, una o más categorías de gasto, el periodo (mes), el monto límite y el porcentaje al que quieres recibir una advertencia (por defecto 80%).
- El consumo se calcula solo, en tiempo real, a partir de tus gastos reales — nunca lo capturas a mano.
- No puedes crear dos presupuestos activos del mismo periodo que compartan una categoría (para no ver el mismo gasto contado dos veces).
- **Duplicar**: copia un presupuesto hacia otro mes, con las mismas categorías y monto.
- **Desactivar**: lo saca de tu seguimiento activo sin borrar su historial de consumo.

---

## 15. Metas

`Metas` en el menú lateral (`/goals`).

Para objetivos financieros concretos: un fondo de emergencia, un viaje, comprar algo, ahorrar para retiro, etc.

- **Crear**: nombre, tipo (General, Ahorro, Compra, Viaje, Educación, Fondo de emergencia, Retiro), monto objetivo, fecha objetivo (opcional) y prioridad.
- **Registrar una aportación**: a diferencia de un simple contador, cada aportación debe vincularse a un movimiento real ya confirmado (buscándolo por descripción) — así tu meta siempre refleja dinero que de verdad ahorraste, no una cifra suelta.
- El avance (monto acumulado y porcentaje) se calcula solo, sumando tus aportaciones.
- **Pausar/reactivar/completar/cancelar** desde el detalle de la meta. Una meta pausada no aparece en tu listado activo por defecto, pero sigue accesible filtrando por "Pausadas".

---

## 16. Patrimonio

`Patrimonio` en el menú lateral (`/wealth`) — tu vista consolidada de todo lo que tienes y debes, más allá de tus cuentas del día a día.

### Activos (`/wealth/assets`)

Inmuebles, vehículos, inversiones, negocios u otros bienes de valor.

- **Registrar**: nombre, tipo, moneda, valor y fecha de esa valuación (y, si quieres, fecha/valor de adquisición).
- **Registrar una nueva valuación**: no sobrescribe la anterior — se guarda el historial completo, y el valor vigente es siempre la valuación más reciente.
- **Marcar como vendido/dado de baja**: lo saca de tu patrimonio vigente sin perder su historial.

### Pasivos (`/wealth/liabilities`)

Hipotecas, créditos automotrices, préstamos personales/familiares/empresariales. **Las tarjetas de crédito no van aquí** — su deuda ya se refleja automáticamente por ser una cuenta tipo Tarjeta de crédito.

- **Registrar**: tipo, monto original, saldo pendiente actual, y opcionalmente vincularlo a un activo (por ejemplo, la hipoteca de una casa que registraste como activo).
- **Actualizar saldo**: se actualiza a mano, guardando el historial de cada actualización.
- **Liquidar/cancelar** cuando termines de pagarlo.

### Patrimonio neto (`/wealth`)

La cifra consolidada: tus cuentas líquidas + tus activos vigentes − la deuda de tus tarjetas − el saldo pendiente de tus pasivos. Es el mismo número que ves en el Dashboard.

---

## 17. Preguntas frecuentes

**¿Por qué mi saldo no cambia si "edito" un movimiento?**
No se editan movimientos financieros ya confirmados. Si te equivocaste, revierte el movimiento (queda registrado que existió y que se corrigió) y registra uno nuevo correcto.

**¿Por qué una tarjeta de crédito no tiene su propia sección?**
Porque es una cuenta más — su saldo (negativo, como deuda) se calcula igual que cualquier otra cuenta. Para pagarla, usa "Pagar tarjeta" en Movimientos.

**¿Puedo tener más de una moneda?**
El MVP no hace conversión entre monedas: si tienes cuentas/activos en monedas distintas, los cálculos agregados (Dashboard, Patrimonio neto, etc.) solo suman los que comparten la moneda que uses con más frecuencia.

**¿Dónde veo el historial completo de una cuenta, no solo el mes actual?**
En [Flujo de efectivo](#5-flujo-de-efectivo) (movimiento por movimiento con saldo corriente) o en [Reportes](#9-reportes) filtrando por esa cuenta en cualquier rango de fechas.

**Importé un CSV dos veces por error, ¿qué hago?**
La importación no detecta duplicados automáticamente — revisa el historial de Movimientos, identifica los duplicados y revierte los que sobren.
