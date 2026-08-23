# Mis Finanzas

# Domain Document

## Accounts

**Versión:** 1.0  
**Estado:** Draft  
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Accounts** representa todos los contenedores financieros donde el usuario administra dinero disponible, deuda o recursos financieros.

Una cuenta constituye el punto de entrada para prácticamente todas las operaciones del sistema.

Las cuentas no representan instituciones financieras.

Representan productos financieros utilizados por el usuario.

---

# Definición

Una cuenta es una entidad financiera capaz de recibir movimientos originados por transacciones.

Toda transacción afecta una o más cuentas mediante movimientos.

Las cuentas son responsables de mantener el historial financiero del usuario.

---

# Responsabilidades

Una cuenta es responsable de:

- Mantener su información general.
- Identificar el tipo de cuenta.
- Mantener su moneda.
- Recibir movimientos.
- Calcular su saldo.
- Participar en transacciones.
- Mantener su historial.
- Poder activarse o desactivarse.

---

# No es responsabilidad de una cuenta

Una cuenta NO debe:

- Clasificar gastos.
- Administrar presupuestos.
- Calcular patrimonio.
- Administrar metas.
- Generar recomendaciones.
- Interpretar movimientos.

---

# Tipos de cuenta

El sistema soportará inicialmente los siguientes tipos.

## BANK_ACCOUNT

Cuenta bancaria tradicional.

Ejemplos

- BBVA Nómina
- Banamex Débito
- Santander

---

## CASH

Representa dinero en efectivo.

Ejemplo

- Cartera
- Caja chica

---

## DIGITAL_WALLET

Dinero administrado mediante plataformas digitales.

Ejemplos

- Mercado Pago
- PayPal

---

## CREDIT_CARD

Representa una tarjeta de crédito.

Las tarjetas se modelan como cuentas cuyo saldo representa deuda.

Una compra disminuye el saldo.

Un pago incrementa el saldo hasta reducir la deuda.

---

## INVESTMENT_ACCOUNT

Representa una cuenta destinada a inversiones.

Ejemplos

- GBM
- CETES
- Actinver

---

## LOAN_ACCOUNT

Representa una obligación financiera.

Ejemplos

- Crédito personal
- Crédito automotriz

---

# Atributos conceptuales

Toda cuenta posee al menos la siguiente información.

- Identificador
- Nombre
- Tipo
- Moneda
- Institución financiera (opcional)
- Descripción
- Estado
- Fecha de creación
- Última actualización

---

# Saldo

El saldo de una cuenta nunca será capturado manualmente.

Siempre será calculado mediante la suma de sus movimientos.

```
Saldo = Σ Movimientos
```

---

# Estado

Una cuenta podrá encontrarse en alguno de los siguientes estados.

ACTIVE

Cuenta disponible para operar.

INACTIVE

Cuenta existente pero sin posibilidad de registrar nuevas operaciones.

ARCHIVED

Cuenta conservada únicamente para fines históricos.

---

# Reglas de negocio

## RN-001

Toda cuenta debe pertenecer a un usuario.

---

## RN-002

Una cuenta posee una única moneda.

---

## RN-003

Una cuenta puede participar en múltiples transacciones.

---

## RN-004

Una cuenta puede recibir múltiples movimientos.

---

## RN-005

Una cuenta no puede eliminarse cuando posee movimientos registrados.

---

## RN-006

El saldo siempre será calculado.

Nunca almacenado manualmente.

---

## RN-007

Las tarjetas de crédito serán modeladas como cuentas.

---

## RN-008

Una cuenta inactiva no podrá recibir nuevas transacciones.

---

## RN-009

Toda cuenta debe mantener el historial completo de sus movimientos.

---

# Eventos del dominio

El contexto Accounts podrá generar los siguientes eventos.

AccountCreated

AccountUpdated

AccountActivated

AccountDeactivated

AccountArchived

---

# Relaciones

Una cuenta puede tener:

- muchos movimientos

Una cuenta participa en:

- muchas transacciones

Una cuenta pertenece a:

- un usuario

---

# Casos de uso

Crear cuenta.

Editar cuenta.

Desactivar cuenta.

Consultar saldo.

Consultar historial.

Consultar movimientos.

---

# Casos futuros

En futuras versiones una cuenta podrá soportar:

- sincronización bancaria
- importación automática
- conciliación bancaria
- múltiples titulares
- cuentas compartidas
- cuentas virtuales

Estos elementos no forman parte del MVP.

---

# Impacto en el dominio

Accounts constituye uno de los agregados principales del contexto Money.

Todas las operaciones financieras comienzan o terminan afectando una cuenta.

El correcto diseño de este agregado garantiza la consistencia del flujo financiero del sistema.
