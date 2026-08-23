# Mis Finanzas

## Glossary

**Versión:** 1.0
**Estado:** Vivo (Living Document)
**Última actualización:** 09 de julio de 2026

---

# Propósito

Este documento define el lenguaje oficial del dominio de **Mis Finanzas**.

Todos los nombres utilizados en la documentación, código fuente, APIs, base de datos y diseño de interfaces deberán derivarse de este glosario.

Si un concepto no existe aquí, no debería existir en el producto.

---

# Cuenta (Account)

Una entidad que representa un lugar donde se almacena dinero disponible o una obligación financiera.

Una cuenta puede representar:

- Cuenta bancaria
- Efectivo
- Wallet digital
- Tarjeta de crédito
- Cuenta de inversión

Una cuenta posee un saldo calculado a partir de sus movimientos.

El saldo nunca deberá almacenarse manualmente.

---

# Transacción (Transaction)

Evento financiero que representa una operación económica realizada por el usuario.

Ejemplos:

- Recibir un salario
- Comprar en un supermercado
- Transferir dinero
- Comprar con tarjeta
- Pagar una tarjeta
- Comprar una inversión

Una transacción puede generar uno o varios movimientos.

---

# Movimiento (Movement)

Impacto financiero que una transacción produce sobre una cuenta.

Los movimientos modifican el saldo de las cuentas.

Ejemplos:

BBVA

-500

Nu

+500

Una transferencia genera dos movimientos.

Una compra en efectivo genera uno.

---

# Categoría (Category)

Clasificación utilizada para organizar las transacciones.

Las categorías serán jerárquicas.

Ejemplo:

Gastos

→ Alimentación

→ Supermercado

---

# Saldo (Balance)

Resultado de sumar todos los movimientos registrados para una cuenta.

El saldo es un valor calculado.

Nunca deberá capturarse manualmente.

---

# Activo (Asset)

Elemento que aporta valor al patrimonio del usuario.

Ejemplos:

- Dinero
- Inversiones
- Casa
- Terreno
- Vehículo

---

# Pasivo (Liability)

Obligación financiera del usuario.

Ejemplos:

- Tarjeta de crédito
- Hipoteca
- Crédito automotriz
- Préstamo personal

---

# Patrimonio (Net Worth)

Valor financiero total del usuario.

Se calcula como:

Patrimonio = Activos − Pasivos

Es el principal indicador del sistema.

---

# Meta Financiera (Goal)

Objetivo económico definido por el usuario.

Ejemplos:

- Fondo de emergencia
- Comprar una casa
- Viajar
- Jubilación

Una meta posee:

- monto objetivo
- fecha objetivo
- progreso
- prioridad
- estado

---

# Presupuesto (Budget)

Monto máximo que el usuario desea gastar durante un periodo determinado.

Generalmente estará asociado a una categoría.

---

# Salud Financiera (Financial Health)

Indicador compuesto que resume la situación financiera del usuario.

Será calculado utilizando diversos factores como:

- liquidez
- endeudamiento
- capacidad de ahorro
- patrimonio
- estabilidad del flujo de efectivo

---

# Liquidez (Liquidity)

Capacidad del usuario para cubrir obligaciones de corto plazo utilizando dinero disponible.

---

# Flujo de Efectivo (Cash Flow)

Movimiento de dinero durante un periodo determinado.

Representa la diferencia entre ingresos y egresos.

---

# Ingreso (Income)

Transacción que incrementa el dinero disponible o el patrimonio del usuario.

Ejemplos:

- Nómina
- Honorarios
- Dividendos
- Intereses
- Venta de un activo

---

# Gasto (Expense)

Transacción que representa el consumo de recursos económicos.

Los gastos afectan el flujo de efectivo y pueden disminuir el patrimonio dependiendo de su naturaleza.

---

# Transferencia (Transfer)

Transacción que mueve dinero entre dos cuentas del mismo usuario.

Una transferencia nunca representa un ingreso ni un gasto.

Siempre genera al menos dos movimientos.

---

# Compra con Tarjeta (Credit Card Purchase)

Transacción realizada utilizando una cuenta de tipo CREDIT_CARD.

Incrementa la deuda registrada en dicha cuenta.

No representa un pago.

---

# Pago de Tarjeta (Credit Card Payment)

Transacción que reduce la deuda registrada en una cuenta tipo CREDIT_CARD mediante una transferencia desde otra cuenta.

No constituye un gasto adicional.

---

# Dashboard

Pantalla principal del sistema.

Su propósito es responder una única pregunta:

> ¿Cómo estoy financieramente hoy?

---

# Usuario (User)

Persona propietaria de la información financiera almacenada en el sistema.

En futuras versiones podrán existir múltiples usuarios, pero el dominio siempre considerará la privacidad y separación completa de la información.

---

# Inteligencia Financiera

Capacidad del sistema para transformar información financiera en recomendaciones, análisis y proyecciones útiles para el usuario.

---

# Convenciones

Todos los conceptos deberán nombrarse de forma consistente en:

- Código fuente
- Base de datos
- APIs
- Interfaces
- Documentación

No deberán existir sinónimos para un mismo concepto.

Por ejemplo:

Correcto

- Transaction
- Movement
- Account

Incorrecto

- Operation
- Entry
- Register
- Financial Record

---

# Impacto en el producto

Este documento constituye el lenguaje ubicuo de Mis Finanzas.

Toda nueva funcionalidad deberá utilizar los conceptos definidos aquí.

Antes de crear una nueva entidad del dominio, deberá evaluarse si el concepto ya existe en este glosario o si requiere ser incorporado formalmente.
