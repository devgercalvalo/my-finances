# Mis Finanzas

# Feature Specification

## Dashboard

**Archivo:** `docs/03-features/dashboard.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 11 de julio de 2026

---

# 1. Objetivo

El Dashboard es la pantalla principal de **Mis Finanzas** y representa el corazón del producto.

Su propósito es responder, en menos de un minuto, la pregunta:

> **¿Cómo están mis finanzas este mes y qué puedo hacer para mejorarlas?**

Toda la experiencia del producto gira alrededor de este objetivo.

El Dashboard no debe ser un reporte contable ni una lista interminable de datos. Debe ser un resumen claro, visual y accionable.

---

# 2. Propósito funcional

El Dashboard permitirá al usuario:

- Comprender rápidamente su situación financiera.
- Visualizar ingresos, gastos y ahorro del mes.
- Identificar si está gastando más de lo recomendable.
- Detectar categorías con mayor consumo.
- Dar seguimiento a presupuestos.
- Dar seguimiento a metas financieras.
- Visualizar el saldo de sus cuentas.
- Conocer su patrimonio estimado.
- Identificar movimientos recientes.
- Recibir recomendaciones automáticas.

El Dashboard será la primera pantalla después del inicio de sesión.

---

# 3. Alcance del MVP

La primera versión incluirá:

- Resumen financiero del mes.
- Total de ingresos.
- Total de gastos.
- Ahorro del mes.
- Balance disponible.
- Lista de cuentas.
- Últimos movimientos.
- Categorías con mayor gasto.
- Estado de presupuestos.
- Estado de metas.
- Recomendaciones básicas.
- Accesos rápidos.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Comparativos anuales.
- Comparativos entre varios meses.
- Inteligencia artificial conversacional.
- Pronósticos financieros.
- Indicadores bursátiles.
- Información bancaria en tiempo real.
- Widgets personalizables.
- Dashboard configurable.
- Gráficas avanzadas.
- Compartir Dashboard.
- Dashboard familiar.

---

# 5. Preguntas que debe responder

Cada vez que el usuario abra la aplicación deberá responder rápidamente:

- ¿Cuánto dinero tengo?
- ¿Cuánto gané este mes?
- ¿Cuánto gasté?
- ¿Estoy ahorrando?
- ¿Estoy respetando mis presupuestos?
- ¿Qué categoría está consumiendo más dinero?
- ¿Cómo va mi patrimonio?
- ¿Qué movimientos hice recientemente?
- ¿Necesito hacer algo hoy?

Si alguna de estas preguntas no puede responderse fácilmente, el Dashboard deberá evolucionar.

---

# 6. Componentes del Dashboard

El Dashboard estará compuesto por los siguientes bloques.

```text
Dashboard
│
├── Saludo
├── Resumen del mes
├── Estado financiero
├── Mis cuentas
├── Gastos por categoría
├── Presupuestos
├── Metas
├── Últimos movimientos
├── Recomendaciones
└── Acciones rápidas
```

---

# 7. Resumen del mes

Será el bloque principal.

Mostrará:

- Ingresos.
- Gastos.
- Ahorro.
- Diferencia respecto al mes anterior (fase futura).

Ejemplo:

```text
Ingresos

$48,000

Gastos

$31,500

Ahorro

$16,500
```

El usuario debe entender estos datos sin realizar cálculos.

---

# 8. Estado financiero

Mostrará indicadores rápidos.

Ejemplo:

```text
Balance disponible

$83,420

Patrimonio

$1,580,000

Deuda

$145,000
```

Durante el MVP el patrimonio podrá calcularse utilizando el modelo definido en Wealth.

---

# 9. Mis cuentas

Mostrará todas las cuentas activas.

Cada tarjeta deberá mostrar:

- Nombre.
- Tipo.
- Saldo.
- Moneda.

Ejemplo:

```text
BBVA Nómina

$28,500
```

```text
Nu

$15,800
```

```text
HSBC Crédito

-$6,200
```

Las tarjetas de crédito deberán mostrar claramente que el saldo representa deuda.

---

# 10. Gastos por categoría

Mostrará las categorías con mayor gasto del mes.

Ejemplo:

```text
Alimentación

$5,200

27%
```

```text
Transporte

$2,800

15%
```

```text
Entretenimiento

$1,600

8%
```

El usuario debe identificar rápidamente dónde se está yendo su dinero.

---

# 11. Presupuestos

Mostrará el estado general de cada presupuesto activo.

Ejemplo:

```text
Supermercado

78%

$3,900 / $5,000
```

Si un presupuesto supera el porcentaje de alerta, deberá resaltarse.

---

# 12. Metas

Mostrará las metas activas.

Ejemplo:

```text
Viaje Japón

42%

$21,000 / $50,000
```

Solo deberán mostrarse las metas activas.

---

# 13. Últimos movimientos

Mostrará las transacciones más recientes.

Cada registro incluirá:

- Descripción.
- Categoría.
- Cuenta.
- Fecha.
- Importe.

Ejemplo:

```text
Amazon

HSBC Crédito

-$850
```

```text
Nómina

BBVA

+$24,000
```

---

# 14. Recomendaciones

Este bloque representa el diferenciador principal del producto.

Durante el MVP las recomendaciones serán generadas mediante reglas simples.

Ejemplos:

- Este mes gastaste más en restaurantes que el mes pasado.
- Tu presupuesto de entretenimiento está al 92%.
- Ya alcanzaste tu meta de ahorro del mes.
- Tus gastos representan el 85% de tus ingresos.
- No has registrado movimientos en efectivo.

Estas recomendaciones deberán ser claras y accionables.

---

# 15. Acciones rápidas

El Dashboard deberá ofrecer accesos rápidos a las operaciones más comunes.

Ejemplos:

- Registrar ingreso.
- Registrar gasto.
- Transferir.
- Pagar tarjeta.
- Crear presupuesto.
- Crear meta.

El objetivo es reducir el número de clics necesarios.

---

# 16. Flujo funcional

```text
Usuario inicia sesión
        │
        ▼
Abrir Dashboard
        │
        ▼
Obtener resumen financiero
        │
        ▼
Obtener cuentas
        │
        ▼
Obtener movimientos recientes
        │
        ▼
Obtener presupuestos
        │
        ▼
Obtener metas
        │
        ▼
Generar recomendaciones
        │
        ▼
Mostrar Dashboard
```

---

# 17. Reglas de negocio

## RN-DASH-001

El Dashboard siempre mostrará información del mes actual por defecto.

---

## RN-DASH-002

Toda la información pertenecerá únicamente al usuario autenticado.

---

## RN-DASH-003

Los cálculos utilizarán únicamente transacciones confirmadas.

---

## RN-DASH-004

Las transferencias no incrementan ingresos ni gastos.

---

## RN-DASH-005

Los pagos de tarjeta no deberán contarse como gastos.

---

## RN-DASH-006

Los movimientos revertidos no deberán participar en los indicadores.

---

## RN-DASH-007

Las recomendaciones nunca modificarán información automáticamente.

---

## RN-DASH-008

Si un bloque no tiene información suficiente, deberá mostrar un estado vacío.

---

## RN-DASH-009

El Dashboard deberá responder rápidamente incluso cuando existan miles de movimientos.

---

# 18. Estados

## Primera vez

Cuando el usuario aún no tenga información financiera.

Ejemplo:

```text
Bienvenido

Comienza agregando tu primera cuenta para empezar a controlar tus finanzas.
```

---

## Sin movimientos

Mostrar una invitación para registrar el primer ingreso o gasto.

---

## Sin presupuestos

Mostrar una invitación para crear el primer presupuesto.

---

## Sin metas

Mostrar una invitación para crear una meta.

---

## Error

Mostrar un mensaje amigable e intentar recuperar la información.

---

# 19. Información requerida

El Dashboard consultará información proveniente de:

- Accounts.
- Transactions.
- Categories.
- Budgets.
- Goals.
- Assets.
- Liabilities.

No será propietario de datos.

---

# 20. Casos de uso relacionados

- Consultar resumen financiero.
- Consultar cuentas.
- Consultar movimientos.
- Consultar presupuestos.
- Consultar metas.
- Consultar patrimonio.
- Obtener recomendaciones.

---

# 21. Rendimiento

El Dashboard deberá cargar rápidamente.

Objetivo inicial:

- Tiempo de respuesta menor a 2 segundos en condiciones normales.

Las consultas deberán optimizarse para evitar múltiples llamadas innecesarias.

---

# 22. Criterios de aceptación

## CA-DASH-001

Después del inicio de sesión el usuario es dirigido al Dashboard.

## CA-DASH-002

El Dashboard muestra únicamente información del usuario autenticado.

## CA-DASH-003

Se muestran ingresos, gastos y ahorro del mes.

## CA-DASH-004

Se muestran las cuentas activas.

## CA-DASH-005

Se muestran los últimos movimientos.

## CA-DASH-006

Los pagos de tarjeta no incrementan los gastos del mes.

## CA-DASH-007

Las transferencias no afectan el resumen de ingresos y gastos.

## CA-DASH-008

Cuando no existen datos suficientes, se muestran estados vacíos amigables.

## CA-DASH-009

Las recomendaciones se generan correctamente.

---

# 23. Métricas futuras

Podrán medirse:

- Tiempo promedio de carga.
- Frecuencia de acceso.
- Widgets más consultados.
- Recomendaciones más útiles.
- Tiempo promedio de permanencia.

---

# 24. Dependencias

El Dashboard depende de:

- Authentication.
- Accounts.
- Transactions.
- Categories.
- Budgets.
- Goals.
- Assets.
- Liabilities.

No deberá contener lógica de negocio propia; únicamente orquestará y presentará información.

---

# 25. Riesgos

## Dashboard demasiado complejo

Puede abrumar al usuario.

**Mitigación:** mostrar únicamente la información más relevante.

---

## Consultas lentas

Pueden afectar la experiencia.

**Mitigación:** consultas optimizadas y agregaciones eficientes.

---

## Información inconsistente

Puede generar desconfianza.

**Mitigación:** todos los indicadores deberán calcularse desde las mismas fuentes de verdad definidas en el dominio.

---

# 26. Decisiones funcionales

## DASH-001

El Dashboard será la pantalla principal del sistema.

## DASH-002

El periodo por defecto será el mes actual.

## DASH-003

El objetivo principal es ofrecer claridad, no cantidad de información.

## DASH-004

Las recomendaciones serán parte integral del Dashboard desde el MVP.

## DASH-005

El Dashboard nunca modificará datos; solo consultará y presentará información.

---

# 27. Documentos relacionados

- `docs/00-product/product-vision.md`
- `docs/01-domain/accounts.md`
- `docs/01-domain/transactions.md`
- `docs/01-domain/categories.md`
- `docs/01-domain/budgets.md`
- `docs/01-domain/goals.md`
- `docs/01-domain/assets.md`
- `docs/01-domain/liabilities.md`
- `docs/04-api/dashboard.md`
- `docs/05-ui/dashboard.md`

---

# 28. Impacto en el producto

El Dashboard será la funcionalidad más utilizada de Mis Finanzas.

Su éxito no se medirá por la cantidad de gráficos o indicadores, sino por la capacidad de ayudar al usuario a comprender rápidamente su situación financiera y tomar mejores decisiones cada día.

Toda evolución futura del producto deberá reforzar este objetivo principal.
