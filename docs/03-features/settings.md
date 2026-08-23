# Mis Finanzas

# Feature Specification

## Settings

**Archivo:** `docs/03-features/settings.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

La funcionalidad **Settings** permite al usuario administrar su perfil financiero y sus preferencias regionales: moneda base, zona horaria, formato de presentación e información de la cuenta.

Pertenece al contexto **Identity**, específicamente a `user_financial_profiles` (`docs/02-architecture/database.md`, sección 8).

---

# 2. Propósito funcional

Settings permitirá al usuario:

- Consultar y editar su nombre para mostrar.
- Consultar y editar su moneda base.
- Consultar y editar su zona horaria y configuración regional (`locale`).
- Cambiar su contraseña.
- Consultar el correo electrónico asociado a su cuenta.

---

# 3. Alcance del MVP

- Un solo perfil financiero por usuario (`user_financial_profiles`), editable.
- Cambio de contraseña mediante Supabase Auth (reutilizando el flujo de `docs/03-features/authentication.md`).
- Selección de moneda base entre un catálogo de monedas soportadas (ISO 4217).
- Selección de zona horaria.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Cambio de correo electrónico.
- Eliminación de cuenta (borrado de datos) — requiere un flujo controlado y explícito, fuera de alcance mientras no se diseñe.
- Múltiples perfiles financieros por usuario.
- Preferencias de notificaciones (ver `docs/03-features/notifications.md`, también diferido).
- Exportación completa de datos del usuario ("mis datos").
- Preferencias de apariencia (tema claro/oscuro) — evaluar en una fase posterior de UI.
- Roles o permisos.

---

# 5. Concepto

Settings responde a la pregunta:

> ¿Cómo quiero que el sistema interprete mis cifras y fechas, y cómo protejo mi acceso?

No contiene reglas financieras: no calcula saldos, no afecta transacciones ni presupuestos. Cambiar la moneda base o la zona horaria del usuario **no convierte** montos ya registrados en otra moneda ni recalcula transacciones pasadas; únicamente cambia cómo se presentan y cómo se determinan los cierres de periodo hacia adelante.

---

# 6. Flujo de edición de perfil

```text
Usuario abre Configuración
        │
        ▼
Editar nombre / moneda base / zona horaria / locale
        │
        ▼
Validar datos
        │
        ▼
Guardar cambios en user_financial_profiles
        │
        ▼
Confirmar actualización
```

---

# 7. Flujo de cambio de contraseña

```text
Usuario abre Configuración → Seguridad
        │
        ▼
Capturar contraseña actual (si Supabase lo requiere) y nueva contraseña
        │
        ▼
Validar y enviar a Supabase Auth
        │
        ▼
Confirmar actualización
```

Este flujo reutiliza las reglas ya definidas en `docs/03-features/authentication.md` (RN-AUTH-008, RN-AUTH-012): la contraseña nunca se almacena en Mis Finanzas.

---

# 8. Información requerida

## Editable

- Nombre para mostrar (opcional).
- Moneda base.
- Zona horaria.
- Configuración regional (`locale`).

## Solo lectura

- Correo electrónico (administrado por Supabase Auth).
- Fecha de creación del perfil.

---

# 9. Información mostrada

```text
Nombre           María López
Correo           maria@ejemplo.com (no editable)
Moneda base      MXN
Zona horaria     America/Mexico_City
Idioma/región    es-MX
```

---

# 10. Casos de uso

## Consultar perfil

Muestra la configuración financiera actual del usuario.

## Editar perfil

Permite modificar nombre, moneda base, zona horaria y locale.

## Cambiar contraseña

Permite establecer una nueva contraseña mediante Supabase Auth.

---

# 11. Reglas de negocio

## RN-SET-001

Cada usuario tiene como máximo un perfil financiero (`user_financial_profiles`), creado automáticamente en su primer inicio de sesión (ver `docs/03-features/authentication.md`, caso de uso 7.8).

## RN-SET-002

La moneda base no obliga a que todas las cuentas del usuario compartan esa moneda; es utilizada como referencia para consolidar indicadores (patrimonio, resumen mensual) mientras el sistema no soporte multi-moneda de forma completa.

## RN-SET-003

Cambiar la moneda base o la zona horaria no modifica transacciones, movimientos, saldos ni valuaciones ya registradas.

## RN-SET-004

La zona horaria del usuario determina el corte de los periodos mensuales usados por Dashboard, Reports y Budgets (ver `docs/02-architecture/tech-stack.md`, sección 29).

## RN-SET-005

El correo electrónico no es editable desde Settings durante el MVP; es propiedad de Supabase Auth.

## RN-SET-006

El usuario únicamente podrá consultar y modificar su propio perfil financiero.

---

# 12. Validaciones

## Nombre para mostrar

- Opcional, máximo 150 caracteres.

## Moneda base

- Código ISO 4217 perteneciente al catálogo soportado por la aplicación.

## Zona horaria

- Debe pertenecer al catálogo de zonas horarias IANA soportado por la aplicación.

## Contraseña nueva

- Sigue las mismas reglas que `docs/03-features/authentication.md`, sección 11.

---

# 13. Estados

El perfil financiero no maneja estados propios visibles al usuario durante el MVP más allá de `ACTIVE`/`INACTIVE` ya definidos en `user_financial_profiles` (ver `docs/02-architecture/database.md`, sección 8), reservado para un futuro flujo de baja de cuenta.

---

# 14. Integración con Identity/Authentication

Settings edita la misma tabla (`user_financial_profiles`) inicializada por Authentication en el primer inicio de sesión. No crea un segundo mecanismo de inicialización.

---

# 15. Integración con Dashboard, Reports y Budgets

La zona horaria y la moneda base configuradas aquí son consumidas por Dashboard, Reports y Budgets para determinar el mes vigente y presentar montos consolidados. Ninguno de esos módulos duplica esta configuración; todos la resuelven desde Identity.

---

# 16. Estados vacíos

No aplica: el perfil financiero siempre existe para un usuario autenticado (se crea automáticamente, ver RN-SET-001), por lo que esta pantalla nunca se muestra vacía.

---

# 17. Criterios de aceptación

## CA-SET-001

El usuario puede consultar su perfil financiero actual.

## CA-SET-002

El usuario puede editar su moneda base y zona horaria.

## CA-SET-003

El usuario puede cambiar su contraseña.

## CA-SET-004

Cambiar la moneda base o la zona horaria no altera transacciones, saldos ni valuaciones ya registradas.

## CA-SET-005

Un usuario no puede consultar ni modificar el perfil financiero de otro usuario.

---

# 18. Rendimiento

La consulta y edición del perfil financiero es una operación de bajo volumen (un registro por usuario); no requiere consideraciones especiales de rendimiento.

---

# 19. Riesgos

## Confusión sobre el efecto de cambiar la moneda base

**Mitigación:** RN-SET-003 y un mensaje explícito en la interfaz aclarando que el cambio no convierte montos históricos.

## Corte de mes inconsistente al cambiar zona horaria a mitad de mes

**Mitigación:** documentar (RN-SET-004) que el cambio aplica hacia adelante; no se recalculan retroactivamente los periodos ya cerrados.

---

# 20. Dependencias

Settings depende de:

- Authentication.

Settings es utilizado (de forma indirecta, vía configuración) por:

- Dashboard.
- Reports.
- Budgets.

Settings no depende de Money, Planning ni Wealth.

---

# 21. Pruebas

## Unitarias

- Validación de moneda base contra el catálogo soportado.
- Validación de zona horaria contra el catálogo soportado.
- Validación de nueva contraseña.

## Integración

- Editar perfil financiero.
- Cambiar contraseña.
- Verificar que la creación del perfil es idempotente (reutiliza la prueba ya definida en Authentication).

## End-to-End

- Editar moneda base y verificar que la interfaz refleja el cambio en el Dashboard.
- Cambiar contraseña y verificar que puede iniciar sesión con la nueva.

---

# 22. Decisiones funcionales

## SET-001

Settings edita el mismo perfil financiero inicializado por Authentication; no introduce una segunda fuente de verdad.

## SET-002

Cambiar moneda base o zona horaria nunca recalcula ni modifica información financiera histórica.

## SET-003

El correo electrónico no es editable desde Settings durante el MVP.

---

# 23. Documentos relacionados

- `docs/03-features/authentication.md`
- `docs/02-architecture/database.md`
- `docs/01-domain/bounded-contexts.md`
- `docs/02-architecture/tech-stack.md`
- `docs/04-api/settings.md`
- `docs/05-ui/settings.md`

---

# 24. Impacto en el producto

Settings es una funcionalidad pequeña pero necesaria: le da al usuario control sobre cómo el sistema interpreta sus cifras y fechas, sin introducir complejidad contable ni reglas financieras propias.
