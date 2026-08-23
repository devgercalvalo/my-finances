# Mis Finanzas

# Domain Document

## Assets

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Assets** representa todos los bienes y recursos que forman parte del patrimonio del usuario.

Un activo posee un valor económico y contribuye positivamente al patrimonio neto.

Los activos permiten al sistema ofrecer una visión completa del patrimonio más allá del dinero disponible en las cuentas.

---

# Definición

Un **Asset** representa cualquier recurso con valor económico perteneciente al usuario.

Los activos pueden ser financieros o no financieros.

Ejemplos:

- Dinero disponible.
- Inversiones.
- Casa.
- Departamento.
- Terreno.
- Automóvil.
- Motocicleta.
- Empresa.
- Obras de arte.
- Metales preciosos.

El valor de un activo puede variar con el tiempo.

---

# Responsabilidades

Un activo es responsable de:

- Representar un bien económico.
- Mantener su información descriptiva.
- Registrar su valor.
- Conservar el historial de valuaciones.
- Formar parte del patrimonio.
- Relacionarse con obligaciones financieras cuando corresponda.

---

# No es responsabilidad de un activo

Un activo NO debe:

- Administrar movimientos financieros.
- Registrar transacciones.
- Calcular presupuestos.
- Ejecutar inversiones.
- Generar recomendaciones.
- Modificar cuentas.

---

# Clasificación

Durante el MVP existirán los siguientes tipos.

## CASH

Dinero disponible.

Representa recursos líquidos.

---

## INVESTMENT

Instrumentos financieros.

Ejemplos:

- CETES
- ETFs
- Acciones
- Fondos

---

## REAL_ESTATE

Bienes inmuebles.

Ejemplos:

- Casa
- Departamento
- Terreno
- Local comercial

---

## VEHICLE

Vehículos.

Ejemplos:

- Automóvil
- Motocicleta
- Camioneta

---

## BUSINESS

Participación en empresas.

---

## OTHER

Cualquier activo que no pertenezca a otra clasificación.

---

# Atributos conceptuales

Todo activo posee al menos la siguiente información:

- Identificador
- Nombre
- Tipo
- Descripción
- Valor actual
- Moneda
- Fecha de adquisición
- Estado
- Usuario propietario

---

# Valuaciones

Todo activo podrá registrar múltiples valuaciones.

Cada valuación contendrá:

- Fecha
- Valor
- Moneda
- Observaciones (opcional)

El valor actual del activo corresponderá a la valuación más reciente.

---

# Estados

## ACTIVE

Activo vigente.

Participa en el cálculo del patrimonio.

---

## SOLD

Activo vendido.

Permanece únicamente con fines históricos.

---

## DISPOSED

Activo dado de baja.

---

# Reglas de negocio

## RN-001

Todo activo pertenece a un usuario.

---

## RN-002

Todo activo debe tener un tipo.

---

## RN-003

Todo activo debe tener una moneda.

---

## RN-004

Todo activo podrá registrar múltiples valuaciones.

---

## RN-005

Las valuaciones nunca deberán eliminarse.

---

## RN-006

La venta de un activo no eliminará su historial.

---

## RN-007

Un activo podrá estar asociado a un pasivo.

Ejemplo:

Casa

↓

Hipoteca

---

## RN-008

El patrimonio utilizará el valor más reciente del activo.

---

## RN-009

Las inversiones representan activos.

No gastos.

---

## RN-010

El historial de valuaciones deberá permanecer disponible para análisis.

---

# Invariantes del agregado

- Un activo siempre pertenece a un único usuario.
- Todo activo debe tener un valor mayor o igual a cero.
- Todo activo debe tener una moneda definida.
- Un activo vendido no puede volver al estado ACTIVE sin una operación de restauración explícita.
- Toda valuación debe conservar su fecha y nunca reemplazar registros anteriores.

---

# Indicadores

Todo activo deberá mostrar:

- Valor actual.
- Valor de adquisición.
- Variación.
- Rendimiento (cuando aplique).
- Fecha de última valuación.
- Estado.

---

# Ejemplos

## Casa

```text id="98jnlt"
Casa Familiar

↓

Valor actual

$3,250,000
```

---

## Automóvil

```text id="9xhf99"
Mazda CX-5

↓

Valor actual

$520,000
```

---

## CETES

```text id="2fphm7"
CETES

↓

Valor actual

$150,000
```

---

# Eventos del dominio

AssetCreated

AssetUpdated

AssetValuationRegistered

AssetSold

AssetDisposed

---

# Relaciones

Un activo:

- pertenece a un usuario.
- puede tener múltiples valuaciones.
- puede relacionarse con uno o varios pasivos.
- participa en el cálculo del patrimonio.
- será utilizado por Insights para generar indicadores.

---

# Casos de uso

Registrar activo.

Editar activo.

Registrar valuación.

Consultar historial de valuaciones.

Marcar activo como vendido.

Consultar patrimonio.

---

# Casos futuros

En futuras versiones un activo podrá soportar:

- fotografías.
- documentos.
- pólizas.
- seguros.
- depreciación automática.
- apreciación automática.
- sincronización con proveedores financieros.
- valuaciones automáticas.
- múltiples propietarios.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Los activos representan patrimonio.

No representan cuentas.

---

## DD-002

Toda valuación conservará su historial.

---

## DD-003

Las inversiones pertenecen al contexto Wealth.

Las operaciones financieras relacionadas pertenecen a Money.

---

## DD-004

El patrimonio utilizará siempre la valuación más reciente.

---

## DD-005

Los activos podrán evolucionar independientemente de las cuentas.

---

# Impacto en el dominio

Assets constituye uno de los agregados principales del contexto **Wealth**.

Su propósito es representar los recursos económicos del usuario y servir como base para el cálculo del patrimonio neto.

La información administrada por este contexto permitirá al sistema ofrecer una visión patrimonial completa, integrando activos financieros y no financieros, y habilitando futuras capacidades de análisis, proyección e inteligencia financiera.
