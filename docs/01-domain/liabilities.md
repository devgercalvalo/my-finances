# Mis Finanzas

# Domain Document

## Liabilities

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Liabilities** representa todas las obligaciones financieras del usuario que disminuyen su patrimonio.

Los pasivos permiten conocer el nivel de endeudamiento, calcular el patrimonio neto y evaluar la salud financiera del usuario.

Las obligaciones financieras pueden estar asociadas a activos específicos o existir de manera independiente.

---

# Definición

Un **Liability** representa una obligación económica pendiente de pago.

Ejemplos:

- Hipoteca.
- Crédito automotriz.
- Préstamo personal.
- Préstamo familiar.
- Crédito empresarial.
- Financiamiento.

Las tarjetas de crédito continúan siendo administradas por el contexto **Money** mediante cuentas de tipo `CREDIT_CARD`.

Sin embargo, su saldo podrá ser considerado por el contexto **Wealth** durante el cálculo del patrimonio.

---

# Responsabilidades

Un pasivo es responsable de:

- Representar una obligación financiera.
- Mantener el saldo pendiente.
- Registrar su información contractual.
- Asociarse a un activo cuando corresponda.
- Participar en el cálculo del patrimonio.
- Conservar su historial.

---

# No es responsabilidad de un pasivo

Un pasivo NO debe:

- Registrar transacciones.
- Administrar movimientos.
- Calcular presupuestos.
- Ejecutar pagos.
- Generar recomendaciones.
- Mantener información bancaria.

---

# Clasificación

Durante el MVP existirán los siguientes tipos.

## MORTGAGE

Crédito hipotecario.

---

## AUTO_LOAN

Crédito automotriz.

---

## PERSONAL_LOAN

Préstamo personal.

---

## BUSINESS_LOAN

Préstamo empresarial.

---

## FAMILY_LOAN

Préstamo con familiares o conocidos.

---

## OTHER

Cualquier obligación no contemplada anteriormente.

---

# Atributos conceptuales

Todo pasivo posee al menos la siguiente información:

- Identificador
- Nombre
- Tipo
- Descripción
- Saldo pendiente
- Moneda
- Fecha de contratación
- Fecha estimada de liquidación
- Estado
- Usuario propietario

---

# Estados

## ACTIVE

La obligación continúa vigente.

---

## PAID

La obligación fue completamente liquidada.

---

## CANCELLED

La obligación deja de formar parte del patrimonio activo.

Su historial permanece disponible.

---

# Reglas de negocio

## RN-001

Todo pasivo pertenece a un usuario.

---

## RN-002

Todo pasivo deberá tener un saldo pendiente mayor o igual a cero.

---

## RN-003

Todo pasivo deberá tener una moneda.

---

## RN-004

Un pasivo podrá asociarse a un activo.

Ejemplo:

Hipoteca

↓

Casa

---

## RN-005

Un pasivo completamente liquidado cambiará al estado PAID.

---

## RN-006

La liquidación de un pasivo no eliminará su historial.

---

## RN-007

Los pagos registrados en Money podrán disminuir el saldo pendiente del pasivo correspondiente.

---

## RN-008

Los pasivos deberán participar en el cálculo del patrimonio.

---

## RN-009

Las tarjetas de crédito no se registrarán como pasivos independientes.

Su deuda será obtenida desde las cuentas de tipo CREDIT_CARD.

---

## RN-010

Todo cambio de saldo deberá conservar trazabilidad.

---

# Invariantes del agregado

- Todo pasivo pertenece a un único usuario.
- El saldo pendiente nunca podrá ser negativo.
- Todo pasivo debe tener una moneda definida.
- Un pasivo liquidado no puede volver al estado ACTIVE sin una operación explícita.
- Ninguna modificación eliminará el historial financiero del pasivo.

---

# Indicadores

Todo pasivo deberá mostrar:

- Saldo pendiente.
- Monto original (cuando exista).
- Porcentaje liquidado.
- Estado.
- Fecha estimada de liquidación.
- Activo relacionado (opcional).

---

# Ejemplos

## Hipoteca

```text id="7s1l0l"
Casa Familiar

↓

Hipoteca

↓

Saldo pendiente

$1,850,000
```

---

## Crédito automotriz

```text id="53txpd"
Mazda CX-5

↓

Saldo pendiente

$185,000
```

---

## Préstamo personal

```text id="ql4vcz"
Banco

↓

Saldo pendiente

$35,000
```

---

# Eventos del dominio

LiabilityCreated

LiabilityUpdated

LiabilityPaid

LiabilityCancelled

LiabilityBalanceUpdated

---

# Relaciones

Un pasivo:

- pertenece a un usuario.
- puede asociarse a un activo.
- participa en el cálculo del patrimonio.
- puede consumir información proveniente de Money para actualizar su saldo.
- será utilizado por Insights para calcular indicadores de endeudamiento.

---

# Casos de uso

Registrar pasivo.

Editar pasivo.

Consultar saldo pendiente.

Registrar actualización de saldo.

Liquidar pasivo.

Consultar historial.

Consultar patrimonio.

---

# Casos futuros

En futuras versiones un pasivo podrá soportar:

- cronograma de pagos.
- tasa de interés.
- amortización.
- pagos extraordinarios.
- documentos.
- instituciones financieras.
- simulaciones de liquidación.
- refinanciamientos.
- múltiples deudores.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Los pasivos representan obligaciones financieras.

No representan movimientos financieros.

---

## DD-002

Las tarjetas de crédito continúan perteneciendo al contexto Money.

Wealth únicamente utilizará su saldo para calcular el patrimonio.

---

## DD-003

Los pagos de un pasivo se registran mediante transacciones del contexto Money.

Liabilities únicamente representa el estado de la obligación.

---

## DD-004

Todo pasivo podrá asociarse opcionalmente a un activo.

---

## DD-005

La historia financiera de un pasivo nunca deberá eliminarse.

---

# Impacto en el dominio

Liabilities constituye uno de los agregados principales del contexto **Wealth**.

Su función es representar todas las obligaciones económicas del usuario y complementar el cálculo del patrimonio neto.

Junto con **Assets**, este contexto proporciona la base para medir la evolución patrimonial, calcular indicadores de endeudamiento y alimentar los módulos de análisis e inteligencia financiera.

La separación entre **Money** (flujo del dinero) y **Wealth** (estado patrimonial) permite mantener un modelo de dominio consistente, escalable y alineado con los principios definidos para Mis Finanzas.
