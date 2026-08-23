# Mis Finanzas

## Bounded Contexts

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# 1. Propósito

Este documento define los **Bounded Contexts** iniciales de **Mis Finanzas**.

Un Bounded Context representa un límite funcional dentro del cual los conceptos, reglas y modelos del dominio tienen un significado específico y consistente.

La definición de estos límites busca:

- Evitar que el dominio se convierta en un modelo único y difícil de mantener.
- Separar responsabilidades.
- Mantener un lenguaje claro dentro de cada módulo.
- Facilitar la evolución independiente de las capacidades del producto.
- Reducir el acoplamiento entre funcionalidades.
- Preparar el sistema para crecer sin necesidad de adoptar microservicios desde el inicio.

Los Bounded Contexts definidos en este documento son límites lógicos y funcionales.

Durante las primeras fases del proyecto se implementarán dentro de un **monolito modular**, no como servicios independientes.

---

# 2. Principio de organización

Cada contexto será responsable de sus propias reglas de negocio.

Un contexto no deberá modificar directamente la información interna de otro contexto.

Cuando una operación necesite afectar varios contextos, la coordinación deberá realizarse mediante:

- Servicios de aplicación.
- Contratos explícitos.
- Eventos de dominio.
- Proyecciones de lectura.
- Casos de uso coordinados.

La base de datos podrá ser compartida durante las primeras fases, pero las tablas, repositorios y servicios deberán respetar los límites definidos.

---

# 3. Mapa general del dominio

```text
┌─────────────────────────────────────────────────────┐
│                    Mis Finanzas                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Identity & Access                                  │
│          │                                          │
│          ▼                                          │
│  Money Management ────────► Planning                │
│          │                       │                   │
│          │                       ▼                   │
│          ├──────────────────► Insights              │
│          │                       ▲                   │
│          ▼                       │                   │
│        Wealth ───────────────────┘                   │
│          │                                          │
│          ▼                                          │
│      Automation                                     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

# 4. Contexto: Identity & Access

## Nombre técnico

`Identity`

## Propósito

Administrar la identidad del usuario, su acceso al sistema y la separación de su información financiera.

Este contexto no contiene reglas financieras.

## Responsabilidades

- Registro de usuarios.
- Inicio y cierre de sesión.
- Recuperación de acceso.
- Administración del perfil.
- Preferencias generales.
- Configuración regional.
- Zona horaria.
- Moneda principal.
- Separación de datos por usuario.
- Sesiones y permisos.

## Conceptos principales

- User
- UserProfile
- Session
- Preference
- BaseCurrency
- Locale
- TimeZone

## Fuera de alcance

Este contexto no debe:

- Calcular saldos.
- Registrar transacciones.
- Administrar cuentas financieras.
- Generar recomendaciones.
- Calcular patrimonio.

## Relación con otros contextos

Todos los registros financieros deberán estar asociados a una identidad o espacio financiero perteneciente al usuario.

---

# 5. Contexto: Money Management

## Nombre técnico

`Money`

## Propósito

Registrar y representar el flujo cotidiano del dinero.

Este contexto constituye el núcleo financiero de la primera versión del producto.

Debe responder principalmente:

> ¿Dónde está mi dinero y cómo se movió?

## Responsabilidades

- Administrar cuentas.
- Registrar transacciones.
- Generar movimientos.
- Administrar categorías.
- Calcular saldos.
- Registrar ingresos.
- Registrar gastos.
- Registrar transferencias.
- Registrar compras con tarjeta de crédito.
- Registrar pagos de tarjetas.
- Gestionar ajustes y reversas.
- Consultar el flujo de efectivo.
- Mantener la trazabilidad de las operaciones.

## Conceptos principales

- Account
- AccountType
- Transaction
- TransactionType
- Movement
- Category
- Balance
- Income
- Expense
- Transfer
- CreditCardPurchase
- CreditCardPayment
- Adjustment
- Reversal
- CashFlow

## Agregados iniciales

### Account

Representa una cuenta financiera del usuario.

Es responsable de:

- Su identidad.
- Su tipo.
- Su estado.
- Su moneda.
- Su configuración básica.

El saldo no será almacenado como una propiedad editable. Será calculado a partir de los movimientos.

### Transaction

Representa un evento financiero.

Es responsable de:

- Describir qué ocurrió.
- Agrupar uno o varios movimientos.
- Mantener el estado de la operación.
- Garantizar que sus movimientos sean consistentes.
- Preservar su trazabilidad.

### Category

Representa una clasificación jerárquica para ingresos y gastos.

## Reglas principales

- Toda afectación a una cuenta debe provenir de un movimiento.
- Todo movimiento debe pertenecer a una transacción.
- Una transferencia debe generar al menos dos movimientos.
- Una transferencia no es un ingreso ni un gasto.
- Un pago de tarjeta no debe contabilizarse como un gasto adicional.
- Las tarjetas de crédito se modelarán como cuentas con saldo negativo.
- Los saldos deben calcularse a partir de los movimientos.
- Las transacciones confirmadas no deberán eliminarse.
- Las correcciones deberán realizarse mediante reversas o ajustes trazables.

## Fuera de alcance

Este contexto no debe:

- Definir metas financieras.
- Evaluar la salud financiera.
- Administrar inmuebles o vehículos.
- Mantener posiciones de inversión avanzadas.
- Generar recomendaciones mediante IA.

---

# 6. Contexto: Planning

## Nombre técnico

`Planning`

## Propósito

Ayudar al usuario a planificar el uso futuro de su dinero.

Debe responder:

> ¿Qué quiero lograr y qué debo hacer para conseguirlo?

## Responsabilidades

- Administrar presupuestos.
- Administrar metas financieras.
- Definir límites por categoría.
- Planificar aportaciones.
- Medir avance de objetivos.
- Proyectar fechas de cumplimiento.
- Crear escenarios de ahorro.
- Administrar prioridades financieras.
- Planificar un fondo de emergencia.

## Conceptos principales

- Budget
- BudgetPeriod
- BudgetLimit
- Goal
- GoalTarget
- Contribution
- EmergencyFund
- SavingPlan
- Projection
- Scenario
- GoalPriority
- GoalProgress

## Agregados iniciales

### Budget

Representa una intención de gasto máximo para un periodo.

Puede estar asociado a:

- Una categoría.
- Un grupo de categorías.
- Un periodo mensual.
- Una cuenta, cuando exista una necesidad específica.

### Goal

Representa un objetivo financiero medible.

Debe contener:

- Monto objetivo.
- Fecha objetivo.
- Prioridad.
- Estado.
- Estrategia de aportación.
- Progreso calculado.

## Reglas principales

- Un presupuesto no modifica transacciones.
- El consumo de un presupuesto se calcula mediante información proveniente de Money.
- Una meta no debe asumir que todo el saldo de una cuenta está disponible para ella.
- Las aportaciones a una meta deberán ser identificables.
- Las proyecciones deben mostrar sus supuestos.
- Los escenarios no deben modificar datos reales.

## Dependencias

Planning consume información de Money para calcular:

- Gastos acumulados.
- Ingresos.
- Capacidad de ahorro.
- Aportaciones.
- Cumplimiento de presupuestos.

Planning no deberá consultar directamente las tablas internas de Money.

---

# 7. Contexto: Wealth

## Nombre técnico

`Wealth`

## Propósito

Representar el patrimonio completo del usuario más allá del flujo mensual de efectivo.

Debe responder:

> ¿Cuánto vale realmente mi patrimonio y cómo está evolucionando?

## Responsabilidades

- Administrar activos no monetarios.
- Administrar pasivos.
- Administrar inversiones.
- Registrar valuaciones.
- Administrar créditos.
- Calcular patrimonio neto.
- Consultar evolución patrimonial.
- Analizar distribución de activos.
- Analizar diversificación.
- Registrar depreciación o apreciación estimada.

## Conceptos principales

- Asset
- Liability
- InvestmentAccount
- InvestmentPosition
- Instrument
- Valuation
- Loan
- Mortgage
- Vehicle
- RealEstate
- NetWorth
- Portfolio
- Return
- Depreciation
- Appreciation

## Agregados previstos

### Asset

Representa un elemento con valor económico.

Ejemplos:

- Inmueble.
- Vehículo.
- Terreno.
- Inversión.
- Bien de valor relevante.

### Liability

Representa una obligación financiera.

Ejemplos:

- Hipoteca.
- Crédito automotriz.
- Préstamo personal.

Las tarjetas de crédito seguirán siendo administradas por Money durante las primeras fases, aunque su deuda contribuya al cálculo patrimonial.

### InvestmentPosition

Representa la participación del usuario en un instrumento financiero.

Podrá contener:

- Cantidad.
- Costo promedio.
- Valor actual.
- Rendimiento.
- Moneda.
- Institución.

## Reglas principales

- El patrimonio neto se calcula como activos menos pasivos.
- Toda valuación debe registrar una fecha.
- El valor actual de un activo no debe reemplazar su historial.
- La compra de una inversión no debe considerarse automáticamente un gasto.
- La venta de un activo no debe considerarse automáticamente un ingreso ordinario.
- Los rendimientos deben distinguir entre realizados y no realizados.
- Las cuentas líquidas de Money podrán contribuir al patrimonio sin duplicarse como activos manuales.

## Dependencias

Wealth consume información de Money para incorporar:

- Saldos de cuentas.
- Deuda de tarjetas.
- Compras y ventas relacionadas con inversiones.
- Pagos de obligaciones.

---

# 8. Contexto: Insights

## Nombre técnico

`Insights`

## Propósito

Transformar la información financiera en explicaciones, métricas y recomendaciones accionables.

Debe responder:

> ¿Cómo estoy y qué debería mejorar?

## Responsabilidades

- Calcular indicadores financieros.
- Generar comparativos mensuales.
- Detectar tendencias.
- Identificar comportamientos relevantes.
- Calcular salud financiera.
- Generar alertas.
- Elaborar recomendaciones.
- Explicar variaciones.
- Preparar información para el dashboard.
- Generar proyecciones analíticas.

## Conceptos principales

- Insight
- Metric
- Indicator
- FinancialHealth
- FinancialHealthScore
- Trend
- Alert
- Recommendation
- Comparison
- Anomaly
- SavingRate
- DebtRatio
- LiquidityRatio
- SpendingPattern

## Tipos de resultados

### Metric

Un valor calculado.

Ejemplos:

- Gastos del mes.
- Capacidad de ahorro.
- Nivel de endeudamiento.

### Insight

Una interpretación de uno o varios datos.

Ejemplo:

> Tus gastos en restaurantes aumentaron un 18% respecto a tu promedio de los últimos seis meses.

### Recommendation

Una acción sugerida.

Ejemplo:

> Reducir $1,000 mensuales en entretenimiento permitiría alcanzar tu fondo de emergencia tres meses antes.

### Alert

Una condición que requiere atención.

Ejemplo:

> El gasto acumulado de transporte ya superó el presupuesto mensual.

## Reglas principales

- Toda métrica debe ser explicable.
- Toda recomendación debe indicar los datos utilizados.
- Un insight no debe modificar información financiera.
- La salud financiera no debe depender de una fórmula oculta.
- Los indicadores deben incluir periodo y moneda.
- Las recomendaciones deben distinguir entre hechos, estimaciones y sugerencias.
- La IA no podrá presentar una recomendación como garantía.
- El usuario siempre conservará la decisión final.

## Dependencias

Insights consume información de:

- Money.
- Planning.
- Wealth.

Insights no debe convertirse en propietario de esos datos.

---

# 9. Contexto: Automation

## Nombre técnico

`Automation`

## Propósito

Reducir la captura manual e incorporar información externa de forma controlada.

Debe responder:

> ¿Cómo registrar información con el menor esfuerzo posible sin perder confiabilidad?

## Responsabilidades

- Importar archivos CSV.
- Procesar estados de cuenta.
- Interpretar tickets.
- Administrar reglas automáticas.
- Proponer categorías.
- Detectar duplicados.
- Conciliar movimientos.
- Gestionar integraciones externas.
- Procesar operaciones pendientes de revisión.
- Automatizar operaciones recurrentes.

## Conceptos principales

- Import
- ImportSource
- ImportedRecord
- CategorizationRule
- RecurringTransaction
- Reconciliation
- DuplicateCandidate
- Integration
- Statement
- Receipt
- ReviewQueue
- ImportStatus

## Reglas principales

- La información importada no debe convertirse automáticamente en transacción confirmada sin una validación confiable.
- Todo registro importado debe conservar su origen.
- El sistema debe evitar duplicar movimientos.
- Las reglas automáticas deben ser auditables.
- Una clasificación sugerida debe distinguirse de una clasificación confirmada.
- Los errores de importación no deben alterar información ya confirmada.
- El usuario debe poder revisar operaciones ambiguas.

## Dependencias

Automation envía operaciones validadas hacia Money.

No debe modificar directamente los saldos ni crear movimientos fuera de las reglas de Money.

---

# 10. Contextos futuros

Los siguientes contextos no forman parte del MVP, pero se contemplan como posibles extensiones.

## Shared Finance

Permitirá administrar finanzas compartidas entre parejas, familias o grupos.

Conceptos previstos:

- Household
- SharedAccount
- SharedExpense
- Contribution
- Ownership
- Settlement

## Financial Assistant

Podrá encapsular la interacción conversacional con el usuario.

Conceptos previstos:

- Conversation
- FinancialQuestion
- AssistantResponse
- SimulationRequest
- Explanation

Inicialmente, las capacidades de IA podrán formar parte de Insights. Solo se separarán cuando su complejidad lo justifique.

## Notifications

Administrará recordatorios y comunicaciones.

Conceptos previstos:

- Notification
- Reminder
- DeliveryChannel
- NotificationPreference

---

# 11. Relaciones entre contextos

## Identity → Todos los contextos

Identity define quién es propietario de la información.

Todos los contextos deben respetar el aislamiento de datos por usuario.

## Money → Planning

Money proporciona información real sobre ingresos, gastos y categorías.

Planning utiliza esa información para evaluar presupuestos y metas.

## Money → Wealth

Money proporciona saldos líquidos, deudas de tarjetas y transacciones relacionadas con activos.

Wealth utiliza esta información para calcular el patrimonio completo.

## Money → Insights

Money proporciona el historial de transacciones y movimientos utilizado para calcular métricas y tendencias.

## Planning → Insights

Planning proporciona metas, presupuestos y proyecciones.

Insights utiliza estos datos para generar alertas y recomendaciones.

## Wealth → Insights

Wealth proporciona patrimonio, activos, pasivos e inversiones.

Insights utiliza esta información para explicar la evolución patrimonial.

## Automation → Money

Automation procesa información externa y solicita a Money la creación de transacciones.

Money valida y aplica sus propias reglas antes de aceptar la operación.

---

# 12. Contratos entre contextos

Los contextos deberán comunicarse mediante contratos explícitos.

Ejemplos conceptuales:

```text
Money.AccountBalanceCalculated
Money.TransactionConfirmed
Money.TransactionReversed
Money.MonthlyCashFlowCalculated

Planning.BudgetExceeded
Planning.GoalProgressUpdated
Planning.GoalAtRisk

Wealth.AssetValuationUpdated
Wealth.NetWorthCalculated
Wealth.LiabilityBalanceUpdated

Automation.ImportCompleted
Automation.TransactionCandidateCreated

Insights.FinancialHealthCalculated
Insights.RecommendationGenerated
```

Los nombres definitivos de los eventos se documentarán cuando se diseñe cada contexto.

---

# 13. Fuente de verdad por concepto

| Concepto                 | Contexto propietario |
| ------------------------ | -------------------- |
| Usuario                  | Identity             |
| Preferencias del usuario | Identity             |
| Cuenta                   | Money                |
| Transacción              | Money                |
| Movimiento               | Money                |
| Categoría                | Money                |
| Saldo de cuenta          | Money                |
| Presupuesto              | Planning             |
| Meta financiera          | Planning             |
| Escenario                | Planning             |
| Activo                   | Wealth               |
| Pasivo                   | Wealth               |
| Inversión                | Wealth               |
| Patrimonio neto          | Wealth               |
| Métrica financiera       | Insights             |
| Salud financiera         | Insights             |
| Recomendación            | Insights             |
| Archivo importado        | Automation           |
| Regla automática         | Automation           |
| Conciliación             | Automation           |

Un concepto solo deberá tener un contexto propietario.

Otros contextos podrán consumir representaciones de lectura, pero no controlar su ciclo de vida.

---

# 14. Estrategia de implementación

Los contextos se implementarán inicialmente dentro de una sola aplicación.

La arquitectura será un **monolito modular full-stack**.

Una posible separación inicial será:

```text
src/
├── modules/
│   ├── identity/
│   ├── money/
│   ├── planning/
│   ├── wealth/
│   ├── insights/
│   └── automation/
```

Cada módulo deberá procurar mantener:

```text
module/
├── domain/
├── application/
├── infrastructure/
└── presentation/
```

La estructura definitiva será documentada en:

```text
docs/02-architecture/folder-structure.md
```

---

# 15. Restricciones arquitectónicas

- Un módulo no deberá importar repositorios internos de otro módulo.
- Un contexto no deberá escribir directamente en tablas pertenecientes a otro contexto.
- Las reglas financieras no deberán implementarse en componentes de interfaz.
- Insights no deberá duplicar las reglas de cálculo de Money o Wealth.
- Automation no deberá crear movimientos sin pasar por Money.
- Identity no deberá conocer reglas financieras.
- Los contextos no se convertirán en microservicios sin una necesidad comprobada.
- La separación lógica tendrá prioridad sobre la separación física.

---

# 16. Orden de desarrollo

Los contextos se abordarán en el siguiente orden:

```text
1. Identity
2. Money
3. Insights básico
4. Planning
5. Wealth
6. Automation
7. Insights avanzado
```

Aunque Identity será necesario para operar el sistema, el primer dominio financiero que deberá diseñarse completamente será Money.

---

# 17. Decisiones pendientes

Los siguientes temas requieren análisis posterior:

- Si las categorías serán exclusivamente propiedad de Money o podrán existir categorías especializadas por contexto.
- Cómo se representará una meta financiada por varias cuentas.
- Cómo evitar duplicar una cuenta de inversión entre Money y Wealth.
- Cómo se calcularán las valuaciones en distintas monedas.
- Cuándo separar Financial Assistant de Insights.
- Si las operaciones recurrentes pertenecerán a Money, Planning o Automation.
- Cómo administrar finanzas compartidas en una futura versión.
- Qué eventos serán síncronos y cuáles asíncronos.

Estas decisiones deberán resolverse mediante documentación de dominio o ADRs.

---

# 18. Impacto en el producto

La división por Bounded Contexts permitirá que **Mis Finanzas** evolucione de manera ordenada sin convertir el dominio en un conjunto de entidades acopladas.

Los límites definidos en este documento deberán respetarse en:

- Diseño funcional.
- Historias de usuario.
- Código.
- Base de datos.
- APIs.
- Eventos.
- Pruebas.
- Organización del repositorio.

Cualquier funcionalidad nueva deberá identificar primero a qué contexto pertenece.

Cuando una capacidad parezca pertenecer a varios contextos, deberá definirse un propietario claro y un contrato explícito de colaboración.
