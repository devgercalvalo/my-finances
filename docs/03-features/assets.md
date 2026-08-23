# Mis Finanzas

# Feature Specification

## Assets

**Archivo:** `docs/03-features/assets.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Assets** permite al usuario registrar los bienes que forman parte de su patrimonio más allá del dinero disponible en sus cuentas: inmuebles, vehículos, inversiones, negocios y otros bienes de valor.

Pertenece al contexto **Wealth**.

---

# 2. Propósito funcional

Assets permitirá al usuario:

- Registrar un activo con su valor actual.
- Actualizar el valor de un activo mediante una nueva valuación, conservando el historial.
- Consultar la evolución del valor de un activo a lo largo del tiempo.
- Marcar un activo como vendido o dado de baja.
- Ver cómo contribuye cada activo a su patrimonio total.

---

# 3. Alcance del MVP

- Tipos: `CASH`, `INVESTMENT`, `REAL_ESTATE`, `VEHICLE`, `BUSINESS`, `OTHER`.
- Captura manual del valor; sin sincronización con proveedores externos.
- Historial de valuaciones con fecha, valor y fuente (`MANUAL`, `PURCHASE`, `MARKET`, `ESTIMATE`, `IMPORT`).
- El valor vigente de un activo es siempre su valuación más reciente.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Sincronización automática de precios de mercado.
- Adjuntar documentos, fotografías o pólizas.
- Depreciación o apreciación automática.
- Múltiples propietarios de un mismo activo.
- Posiciones de inversión detalladas (cantidad de títulos, costo promedio, rendimiento realizado/no realizado).

---

# 5. Concepto

Un activo responde a la pregunta:

> ¿Qué bienes tengo, además del dinero en mis cuentas, y cuánto valen hoy?

**Importante:** el dinero que ya vive en una cuenta de Money (bancaria, efectivo, wallet, inversión) **no debe duplicarse** aquí como activo manual. El tipo `CASH` en Assets se reserva para dinero líquido que no esté representado por ninguna cuenta de Money, y su uso debe ser la excepción, no la regla (ver `docs/01-domain/assets.md`, sección "Observación sobre CASH" en `database.md`).

---

# 6. Flujo de creación

```text
Usuario abre Patrimonio → Activos
        │
        ▼
Nuevo activo
        │
        ▼
Capturar nombre, tipo, valor actual, moneda, fecha de adquisición (opcional)
        │
        ▼
Validar datos
        │
        ▼
Guardar activo + primera valuación
```

---

# 7. Flujo de nueva valuación

```text
Usuario abre un activo existente
        │
        ▼
Registrar nueva valuación
        │
        ▼
Capturar fecha, valor, fuente, notas (opcional)
        │
        ▼
Guardar valuación
        │
        ▼
El valor vigente del activo pasa a ser esta nueva valuación
```

---

# 8. Información requerida

## Obligatoria

- Nombre.
- Tipo.
- Moneda.
- Valor actual (crea la primera valuación).

## Opcional

- Descripción.
- Fecha de adquisición.
- Valor de adquisición.

---

# 9. Información mostrada

Cada activo deberá mostrar:

- Nombre.
- Tipo.
- Valor actual (última valuación).
- Variación respecto al valor de adquisición, cuando exista.
- Fecha de la última valuación.
- Estado.

Ejemplo:

```text
Casa Familiar
Inmueble
$3,250,000
```

```text
Mazda CX-5
Vehículo
$520,000
```

---

# 10. Casos de uso

## Registrar activo

Crea un activo junto con su primera valuación.

## Editar activo

Permite modificar nombre, descripción y tipo. No modifica el historial de valuaciones.

## Registrar valuación

Agrega un nuevo valor con fecha, sin sobrescribir valuaciones anteriores.

## Consultar historial de valuaciones

Muestra la evolución del valor de un activo a lo largo del tiempo.

## Marcar como vendido

Cambia el estado del activo a `SOLD`; deja de participar en el cálculo vigente del patrimonio, conservando su historial.

## Marcar como dado de baja

Cambia el estado del activo a `DISPOSED` (por ejemplo, un vehículo siniestrado o un bien perdido).

---

# 11. Reglas de negocio

## RN-AST-001

Todo activo pertenece a un usuario y tiene un tipo y una moneda definidos.

## RN-AST-002

El valor vigente de un activo es siempre su valuación más reciente por fecha.

## RN-AST-003

Las valuaciones nunca se editan ni se eliminan; una corrección se registra como una nueva valuación.

## RN-AST-004

Un activo `SOLD` o `DISPOSED` conserva su historial completo y dejará de sumar al patrimonio vigente.

## RN-AST-005

El dinero ya representado por una cuenta de Money no debe registrarse nuevamente como activo `CASH` manual.

## RN-AST-006

Un activo podrá asociarse opcionalmente a un pasivo relacionado (por ejemplo, una casa con su hipoteca), sin que esto modifique el valor de ninguno de los dos.

## RN-AST-007

El usuario únicamente podrá consultar y modificar sus propios activos.

---

# 12. Validaciones

## Nombre

- Obligatorio, máximo 150 caracteres.

## Tipo

- Debe pertenecer al catálogo permitido.

## Moneda

- Código ISO 4217.

## Valor

- Mayor o igual a cero.

## Fecha de adquisición

- No podrá ser futura, cuando se proporcione.

---

# 13. Estados

```text
ACTIVE
SOLD
DISPOSED
```

Solo los activos `ACTIVE` participan en el cálculo vigente del patrimonio.

---

# 14. Integración con Wealth (patrimonio)

El patrimonio neto (`docs/03-features/liabilities.md`, sección de cálculo de patrimonio) suma el valor vigente de todos los activos `ACTIVE` del usuario. Assets no calcula el patrimonio por sí mismo; provee los valores que Wealth consolida junto con Money (saldos líquidos, deuda de tarjeta) y Liabilities.

---

# 15. Integración con Dashboard

El Dashboard muestra el patrimonio total, que incluye la suma de los activos vigentes, sin desglosar el detalle completo (el detalle vive en la sección de Patrimonio).

---

# 16. Estados vacíos

## Sin activos

```text
Aún no has registrado activos.

Agrega tus bienes (inmuebles, vehículos, inversiones) para ver tu patrimonio completo.
```

---

# 17. Criterios de aceptación

## CA-AST-001

El usuario puede registrar un activo con su valor inicial.

## CA-AST-002

El usuario puede registrar una nueva valuación sin perder las anteriores.

## CA-AST-003

El valor mostrado de un activo corresponde a su valuación más reciente.

## CA-AST-004

Un activo marcado como vendido deja de sumar al patrimonio vigente, conservando su historial.

## CA-AST-005

Un usuario no puede consultar ni modificar activos de otro usuario.

---

# 18. Rendimiento

La consulta del valor vigente de todos los activos de un usuario deberá resolverse eficientemente (por ejemplo, mediante una consulta que obtenga solo la valuación más reciente por activo), dado su uso frecuente desde el Dashboard.

---

# 19. Riesgos

## Duplicación con cuentas de Money

**Mitigación:** RN-AST-005 y validación en la interfaz al crear un activo `CASH`, recordando que el dinero en cuentas ya se refleja automáticamente en el patrimonio vía Money.

## Valores desactualizados

**Mitigación:** mostrar de forma visible la fecha de la última valuación para que el usuario sepa qué tan vigente es la cifra.

---

# 20. Dependencias

Assets depende de:

- Authentication.

Assets es utilizado por:

- Dashboard (patrimonio).
- Liabilities (relación opcional activo-pasivo).

Assets no depende de Money, Planning ni Dashboard.

---

# 21. Pruebas

## Unitarias

- El valor vigente corresponde a la valuación más reciente.
- Una nueva valuación no sobrescribe las anteriores.
- Un activo vendido o dado de baja deja de sumar al patrimonio vigente.

## Integración

- Registrar activo con valuación inicial.
- Registrar valuaciones adicionales y verificar el orden histórico.
- Marcar como vendido y verificar que se excluye del patrimonio vigente.

## End-to-End

- Registrar un activo y verificar que aparece en el patrimonio del Dashboard.
- Actualizar su valor y verificar que el patrimonio se recalcula.

---

# 22. Decisiones funcionales

## AST-001

El valor de un activo siempre se deriva de su historial de valuaciones; nunca se sobrescribe.

## AST-002

El dinero ya representado en cuentas de Money no se duplica como activo manual.

## AST-003

Vender o dar de baja un activo no borra su historial.

---

# 23. Documentos relacionados

- `docs/01-domain/assets.md`
- `docs/01-domain/liabilities.md`
- `docs/02-architecture/database.md`
- `docs/03-features/liabilities.md`
- `docs/03-features/dashboard.md`
- `docs/04-api/assets.md`
- `docs/05-ui/assets.md`

---

# 24. Impacto en el producto

Assets completa la fotografía financiera del usuario más allá del flujo mensual de dinero, permitiendo que Mis Finanzas responda no solo "¿cómo estoy este mes?" sino también "¿cuánto valgo realmente?".
