# Mis Finanzas

# Domain Document

## Categories

**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 09 de julio de 2026

---

# Objetivo

El contexto **Categories** representa la clasificación financiera utilizada para organizar las transacciones registradas por el usuario.

Las categorías permiten comprender en qué se utiliza el dinero, generar reportes, evaluar presupuestos y producir análisis financieros.

Las categorías no afectan los saldos de las cuentas ni modifican el comportamiento de las transacciones.

Su propósito es proporcionar contexto financiero.

---

# Definición

Una **Categoría** es una clasificación jerárquica utilizada para organizar transacciones según su naturaleza.

Las categorías permiten responder preguntas como:

- ¿En qué gasto más dinero?
- ¿Cuánto ingreso proviene de mi salario?
- ¿Cuál es mi gasto mensual en transporte?
- ¿Qué porcentaje destino al entretenimiento?

Las categorías se aplican sobre transacciones y nunca sobre movimientos.

---

# Responsabilidades

Una categoría es responsable de:

- Clasificar transacciones.
- Organizar la información financiera.
- Formar estructuras jerárquicas.
- Facilitar reportes.
- Servir como base para presupuestos.
- Permitir análisis estadísticos.

---

# No es responsabilidad de una categoría

Una categoría NO debe:

- Modificar saldos.
- Participar en cálculos de patrimonio.
- Representar cuentas.
- Administrar presupuestos.
- Generar recomendaciones.
- Modificar transacciones.

---

# Tipos de categoría

Durante el MVP existirán dos grandes grupos.

## Income

Clasifica transacciones que incrementan los recursos financieros.

Ejemplos:

- Nómina
- Honorarios
- Dividendos
- Intereses
- Reembolsos
- Ventas

---

## Expense

Clasifica transacciones que representan consumo de recursos.

Ejemplos:

- Alimentación
- Transporte
- Vivienda
- Salud
- Educación
- Entretenimiento
- Compras
- Servicios

---

# Estructura jerárquica

Las categorías podrán organizarse mediante una estructura padre-hijo.

Ejemplo:

```text id="t8d0gs"
Expense

└── Alimentación

    ├── Supermercado

    ├── Restaurantes

    └── Café
```

Otro ejemplo:

```text id="exj0si"
Expense

└── Transporte

    ├── Gasolina

    ├── Casetas

    ├── Estacionamiento

    └── Uber
```

La jerarquía permitirá generar reportes agregados y detallados.

---

# Atributos conceptuales

Toda categoría posee al menos la siguiente información:

- Identificador
- Nombre
- Tipo
- Categoría padre (opcional)
- Descripción
- Icono (opcional)
- Color (opcional)
- Estado
- Orden de visualización

---

# Estado

Una categoría podrá encontrarse en alguno de los siguientes estados.

## ACTIVE

Disponible para nuevas transacciones.

---

## INACTIVE

No podrá asignarse a nuevas transacciones.

Las transacciones históricas conservarán la referencia.

---

# Reglas de negocio

## RN-001

Toda categoría pertenece a un usuario.

---

## RN-002

Una categoría puede contener múltiples subcategorías.

---

## RN-003

Una categoría hija solo puede tener un padre.

---

## RN-004

Las categorías podrán organizarse en múltiples niveles.

---

## RN-005

Una transacción podrá tener únicamente una categoría.

---

## RN-006

Una categoría inactiva no podrá utilizarse para nuevas transacciones.

---

## RN-007

Las categorías con transacciones asociadas no podrán eliminarse.

---

## RN-008

Las categorías podrán cambiar de nombre sin afectar el historial financiero.

---

## RN-009

Las categorías deberán mantener el historial de las transacciones previamente clasificadas.

---

## RN-010

Las categorías deberán permitir reordenamiento visual sin afectar el dominio.

---

# Ejemplos

## Categoría simple

```text id="jbpwvb"
Expense

↓

Supermercado
```

---

## Categoría jerárquica

```text id="3t13vh"
Expense

↓

Hogar

↓

Servicios

↓

Internet
```

---

## Ingresos

```text id="nyjnit"
Income

↓

Nómina

↓

Empresa Principal
```

---

# Relación con otros contextos

Las categorías pertenecen al contexto **Money**.

Serán utilizadas por:

- Planning (presupuestos)
- Insights (análisis)
- Dashboard
- Reportes

Las categorías nunca deberán pertenecer simultáneamente a varios contextos.

---

# Eventos del dominio

CategoryCreated

CategoryUpdated

CategoryActivated

CategoryDeactivated

CategoryReordered

---

# Casos de uso

Crear categoría.

Editar categoría.

Crear subcategoría.

Consultar árbol de categorías.

Activar categoría.

Desactivar categoría.

Reordenar categorías.

Consultar categorías utilizadas.

---

# Casos futuros

En futuras versiones las categorías podrán soportar:

- reglas automáticas de clasificación.
- categorías sugeridas mediante IA.
- categorías compartidas.
- categorías del sistema.
- etiquetas múltiples.
- alias.
- iconografía personalizada.
- importación de catálogos.

Estos elementos no forman parte del MVP.

---

# Decisiones de diseño

## DD-001

Las categorías clasifican transacciones.

Nunca clasifican movimientos.

---

## DD-002

Las categorías son completamente jerárquicas.

---

## DD-003

Las categorías no afectan cálculos financieros.

Su función es organizacional y analítica.

---

## DD-004

Las categorías podrán evolucionar sin afectar la integridad del historial financiero.

---

## DD-005

Los presupuestos utilizarán categorías como referencia, pero no serán propietarios de ellas.

---

# Impacto en el dominio

Categories proporciona la estructura necesaria para organizar la información financiera del usuario.

Aunque no modifica saldos ni patrimonio, constituye un elemento fundamental para la generación de reportes, presupuestos, métricas e inteligencia financiera.

La correcta definición de las categorías permitirá al sistema responder preguntas sobre hábitos de consumo, tendencias y distribución del gasto, convirtiéndose en uno de los principales insumos para los módulos de análisis e inteligencia.
