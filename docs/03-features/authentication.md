# Mis Finanzas

# Feature Specification

## Authentication

**Archivo:** `docs/03-features/authentication.md`
**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 11 de julio de 2026

---

# 1. Objetivo

La funcionalidad de autenticación permitirá identificar al usuario, proteger su información financiera y mantener una sesión segura dentro de Mis Finanzas.

La autenticación será la puerta de entrada al sistema y deberá garantizar que cada usuario solo pueda consultar y modificar su propia información.

Durante el MVP se utilizará autenticación mediante correo electrónico y contraseña, administrada por Supabase Auth.

---

# 2. Propósito funcional

Authentication deberá permitir que el usuario:

- Inicie sesión.
- Cierre sesión.
- Recupere el acceso a su cuenta.
- Restablezca su contraseña.
- Mantenga una sesión válida.
- Acceda únicamente a las rutas privadas.
- Sea redirigido correctamente según el estado de su sesión.
- Mantenga aislada su información financiera.

---

# 3. Alcance del MVP

La primera versión incluirá:

- Inicio de sesión con correo electrónico y contraseña.
- Cierre de sesión.
- Solicitud de recuperación de contraseña.
- Restablecimiento de contraseña.
- Validación de sesión del lado servidor.
- Protección de rutas privadas.
- Redirección de usuarios autenticados fuera de las páginas públicas de acceso.
- Creación automática del perfil financiero inicial cuando corresponda.
- Manejo de errores de autenticación.
- Persistencia segura de sesión mediante Supabase Auth.

---

# 4. Fuera de alcance

No forman parte del MVP:

- Inicio de sesión con Google.
- Inicio de sesión con Apple.
- Inicio de sesión con Microsoft.
- Autenticación mediante número telefónico.
- Autenticación biométrica.
- Autenticación multifactor.
- Inicio de sesión sin contraseña.
- Invitaciones.
- Finanzas compartidas.
- Administración de múltiples perfiles financieros.
- Roles administrativos.
- Inicio de sesión empresarial.
- Single Sign-On.

Estas capacidades podrán evaluarse en fases futuras.

---

# 5. Usuario principal

El usuario principal es una persona que desea administrar su información financiera personal.

Durante el MVP existirá un solo tipo funcional de usuario:

```text
USER
```

No será necesario implementar un sistema de roles para el núcleo inicial.

---

# 6. Dependencias

Authentication dependerá de:

- Supabase Auth.
- Next.js.
- Sesiones HTTP seguras.
- El contexto Identity.
- La tabla `user_financial_profiles`.
- Variables de entorno.
- Middleware o validación equivalente del lado servidor.

Authentication no dependerá de los módulos financieros.

---

# 7. Casos de uso

## 7.1 Iniciar sesión

Permite al usuario autenticarse mediante correo electrónico y contraseña.

### Datos requeridos

- Correo electrónico.
- Contraseña.

### Resultado exitoso

- Se crea una sesión válida.
- El usuario es redirigido al dashboard.
- La aplicación puede obtener su identidad autenticada.
- El usuario puede acceder a rutas privadas.

### Resultado fallido

- No se crea una sesión.
- Se muestra un mensaje seguro.
- No se revela si el correo existe, salvo cuando Supabase lo requiera explícitamente.

---

## 7.2 Cerrar sesión

Permite terminar la sesión activa.

### Resultado esperado

- La sesión deja de ser válida.
- Las cookies o credenciales de sesión son invalidadas.
- El usuario es redirigido al inicio de sesión.
- Las rutas privadas dejan de estar disponibles.

---

## 7.3 Solicitar recuperación de contraseña

Permite enviar al usuario un enlace de recuperación.

### Datos requeridos

- Correo electrónico.

### Resultado esperado

La aplicación muestra un mensaje neutral:

> Si existe una cuenta asociada al correo, recibirás instrucciones para restablecer tu contraseña.

Este mensaje deberá evitar revelar si el correo se encuentra registrado.

---

## 7.4 Restablecer contraseña

Permite definir una nueva contraseña a partir de una sesión o enlace de recuperación válido.

### Datos requeridos

- Nueva contraseña.
- Confirmación de contraseña.

### Resultado exitoso

- La contraseña es actualizada.
- El usuario puede iniciar sesión con la nueva contraseña.
- El enlace utilizado deja de ser válido según las reglas de Supabase.

---

## 7.5 Validar sesión

Permite verificar que una solicitud pertenece a un usuario autenticado.

### Resultado esperado

- Si la sesión es válida, se obtiene el identificador del usuario.
- Si no es válida, se rechaza la operación.
- Ningún caso de uso financiero confía en un `userId` enviado por el cliente.

---

## 7.6 Proteger rutas privadas

Impide el acceso a páginas privadas cuando no existe una sesión válida.

Ejemplos:

```text
/dashboard
/accounts
/transactions
/categories
/budgets
/goals
/wealth
/settings
```

### Resultado esperado

Un usuario sin sesión será redirigido a:

```text
/login
```

---

## 7.7 Redirigir usuarios autenticados

Un usuario con sesión válida no deberá permanecer en páginas destinadas a usuarios no autenticados.

Ejemplos:

```text
/login
/forgot-password
```

### Resultado esperado

El usuario será redirigido al dashboard.

---

## 7.8 Crear perfil financiero inicial

Cuando un usuario autenticado no tenga un registro en `user_financial_profiles`, la aplicación deberá crear su configuración inicial.

Valores predeterminados:

```text
baseCurrency = MXN
locale = es-MX
timeZone = America/Mexico_City
status = ACTIVE
```

La creación deberá ser idempotente.

---

# 8. Flujo de inicio de sesión

```text
Usuario abre /login
        │
        ▼
Captura correo y contraseña
        │
        ▼
Validación de formulario
        │
        ▼
Supabase Auth valida credenciales
        │
        ├── Error
        │     └── Mostrar mensaje seguro
        │
        └── Éxito
              │
              ▼
        Crear o validar perfil financiero
              │
              ▼
        Redirigir a /dashboard
```

---

# 9. Flujo de recuperación

```text
Usuario abre /forgot-password
        │
        ▼
Captura correo
        │
        ▼
Solicitar correo de recuperación
        │
        ▼
Mostrar mensaje neutral
        │
        ▼
Usuario abre enlace recibido
        │
        ▼
Captura nueva contraseña
        │
        ▼
Actualizar contraseña
        │
        ▼
Redirigir a /login o /dashboard
```

---

# 10. Reglas de negocio

## RN-AUTH-001

Toda operación financiera requiere una sesión autenticada.

---

## RN-AUTH-002

El identificador del usuario deberá obtenerse desde la sesión validada.

Nunca deberá confiarse en un identificador enviado por el navegador.

---

## RN-AUTH-003

Un usuario solo podrá acceder a información asociada a su propia identidad.

---

## RN-AUTH-004

Las rutas privadas deberán validar la sesión del lado servidor.

---

## RN-AUTH-005

El cierre de sesión deberá invalidar el acceso a las rutas privadas.

---

## RN-AUTH-006

Los mensajes de error no deberán revelar información sensible.

---

## RN-AUTH-007

La recuperación de contraseña deberá mostrar una respuesta neutral aunque el correo no exista.

---

## RN-AUTH-008

La contraseña nunca será almacenada por Mis Finanzas.

Será administrada exclusivamente por Supabase Auth.

---

## RN-AUTH-009

El perfil financiero inicial deberá crearse una sola vez por usuario.

---

## RN-AUTH-010

Una sesión expirada deberá tratarse como una sesión no autenticada.

---

## RN-AUTH-011

Las operaciones sensibles deberán ejecutarse exclusivamente del lado servidor.

---

## RN-AUTH-012

Las credenciales administrativas de Supabase nunca deberán exponerse al cliente.

---

# 11. Validaciones

## Correo electrónico

- Obligatorio.
- Formato válido.
- Debe eliminar espacios al inicio y al final.
- Deberá normalizarse cuando corresponda.

## Contraseña

Durante el MVP deberá cumplir al menos con:

- Campo obligatorio.
- Longitud mínima definida por la configuración de Supabase.
- No deberá mostrarse en texto plano de forma predeterminada.

## Confirmación de contraseña

- Obligatoria en el flujo de restablecimiento.
- Debe coincidir con la nueva contraseña.

---

# 12. Estados de la interfaz

## Estado inicial

El formulario se muestra vacío y listo para capturar información.

## Estado de envío

- El botón principal se deshabilita.
- Se muestra un indicador de carga.
- Se evita enviar el formulario varias veces.

## Estado exitoso

- Se realiza la redirección correspondiente.
- No se mantiene información sensible en el formulario.

## Estado de error

Se muestra un mensaje comprensible sin exponer detalles técnicos.

Ejemplos:

- No fue posible iniciar sesión.
- Revisa tus datos e inténtalo nuevamente.
- El enlace de recuperación ya no es válido.
- No fue posible actualizar la contraseña.

---

# 13. Manejo de errores

La funcionalidad deberá diferenciar internamente entre:

- Credenciales inválidas.
- Sesión expirada.
- Enlace de recuperación inválido.
- Contraseña no aceptada.
- Error de conexión.
- Error inesperado de Supabase.
- Error al crear el perfil financiero.
- Usuario inactivo.

La interfaz no deberá mostrar mensajes técnicos, códigos internos ni respuestas completas del proveedor.

---

# 14. Seguridad

## 14.1 Cookies y sesión

La sesión deberá administrarse utilizando los mecanismos recomendados por Supabase para Next.js.

Las cookies de sesión deberán utilizar configuración segura según el entorno.

## 14.2 Server-side validation

La existencia de una sesión en el navegador no será suficiente.

Los casos de uso deberán validar la sesión en el servidor.

## 14.3 Variables de entorno

Las variables privadas no deberán tener el prefijo público de Next.js.

Las credenciales administrativas solo estarán disponibles del lado servidor.

## 14.4 Protección contra enumeración

Los flujos de recuperación no deberán confirmar públicamente si un correo está registrado.

## 14.5 Logging

No deberán registrarse:

- Contraseñas.
- Tokens.
- Cookies.
- Enlaces completos de recuperación.
- Datos completos de sesión.

## 14.6 Autorización

La autenticación responde:

> ¿Quién es el usuario?

La autorización responde:

> ¿Puede acceder a este recurso?

Toda consulta financiera deberá validar ambas condiciones.

---

# 15. Sesión y navegación

## Usuario no autenticado

Puede acceder a:

```text
/login
/forgot-password
/reset-password
```

No puede acceder a:

```text
/dashboard
/accounts
/transactions
/categories
/budgets
/goals
/assets
/liabilities
/settings
```

## Usuario autenticado

Puede acceder a las rutas privadas.

Si intenta acceder a `/login`, deberá ser redirigido al dashboard.

---

# 16. Integración con Identity

Authentication forma parte del contexto Identity.

Supabase Auth será propietario de:

- Credenciales.
- Sesiones.
- Recuperación de contraseña.
- Identificador autenticado.

Mis Finanzas será propietario de:

- Perfil financiero.
- Moneda base.
- Zona horaria.
- Configuración regional.
- Estado funcional del usuario dentro de la aplicación.

---

# 17. Integración con Money y otros contextos

Los módulos financieros no deberán conocer directamente los detalles de Supabase Auth.

Deberán recibir un contexto autenticado con al menos:

```text
AuthenticatedUser
├── userId
├── email
├── baseCurrency
├── locale
└── timeZone
```

La implementación podrá resolver estos datos mediante un servicio o puerto del contexto Identity.

---

# 18. Datos persistidos

Authentication utilizará las identidades de:

```text
auth.users
```

La configuración financiera se almacenará en:

```text
user_financial_profiles
```

No deberá crearse una tabla adicional de contraseñas o sesiones propias.

---

# 19. Eventos funcionales

Podrán existir los siguientes eventos internos:

```text
UserSignedIn
UserSignedOut
PasswordRecoveryRequested
PasswordUpdated
FinancialProfileInitialized
SessionExpired
```

Durante el MVP no será obligatorio persistir estos eventos.

---

# 20. Criterios de aceptación

## CA-AUTH-001

Dado un usuario con credenciales válidas, cuando inicia sesión, entonces accede al dashboard.

## CA-AUTH-002

Dado un usuario con credenciales inválidas, cuando intenta iniciar sesión, entonces permanece en la pantalla y recibe un mensaje seguro.

## CA-AUTH-003

Dado un usuario no autenticado, cuando intenta abrir una ruta privada, entonces es redirigido a `/login`.

## CA-AUTH-004

Dado un usuario autenticado, cuando abre `/login`, entonces es redirigido al dashboard.

## CA-AUTH-005

Dado un usuario autenticado, cuando cierra sesión, entonces deja de tener acceso a rutas privadas.

## CA-AUTH-006

Dado un correo capturado en recuperación, cuando se procesa la solicitud, entonces siempre se muestra una respuesta neutral.

## CA-AUTH-007

Dado un enlace de recuperación válido, cuando el usuario establece una contraseña aceptada, entonces puede volver a iniciar sesión.

## CA-AUTH-008

Dado un usuario autenticado sin perfil financiero, cuando accede por primera vez, entonces el sistema crea su perfil inicial.

## CA-AUTH-009

Dado un usuario con perfil existente, cuando inicia sesión nuevamente, entonces el sistema no crea registros duplicados.

## CA-AUTH-010

Dado un usuario autenticado, cuando consulta información financiera, entonces solo obtiene registros asociados a su identidad.

---

# 21. Pruebas requeridas

## Pruebas unitarias

- Validación del formulario de inicio de sesión.
- Validación de correo.
- Validación de contraseña.
- Coincidencia de contraseñas.
- Mapeo seguro de errores.
- Creación idempotente del perfil financiero.

## Pruebas de integración

- Inicio de sesión válido.
- Inicio de sesión inválido.
- Cierre de sesión.
- Recuperación de contraseña.
- Restablecimiento de contraseña.
- Resolución del usuario autenticado.
- Creación de perfil financiero.
- Protección de información por usuario.

## Pruebas end-to-end

- Iniciar sesión y acceder al dashboard.
- Intentar acceder a una ruta privada sin sesión.
- Cerrar sesión y validar la redirección.
- Solicitar recuperación de contraseña.
- Restablecer contraseña mediante un flujo controlado.
- Confirmar que un usuario no puede acceder a información de otro.

---

# 22. Observabilidad

Podrán registrarse eventos técnicos como:

- Inicio de sesión exitoso.
- Inicio de sesión fallido sin incluir credenciales.
- Cierre de sesión.
- Error de proveedor.
- Error al crear perfil financiero.
- Sesión expirada.

Los registros deberán incluir únicamente información mínima para diagnóstico.

No deberán registrar tokens ni contraseñas.

---

# 23. Accesibilidad

Los formularios deberán:

- Tener etiquetas visibles.
- Permitir navegación mediante teclado.
- Mostrar errores asociados al campo correspondiente.
- Utilizar mensajes comprensibles.
- Mantener foco adecuado después de un error.
- No depender únicamente del color.
- Incluir estados accesibles durante la carga.

---

# 24. Responsive

Las pantallas de autenticación deberán funcionar correctamente en:

- Teléfonos.
- Tabletas.
- Escritorio.

El formulario deberá mantener una anchura legible y no requerir desplazamiento horizontal.

---

# 25. Dependencias técnicas previstas

La implementación podrá utilizar:

- Supabase Auth.
- Clientes de Supabase para servidor y navegador.
- Next.js App Router.
- Server Actions.
- Zod.
- React Hook Form.
- Middleware o validación server-side equivalente.

Las versiones específicas permanecerán en `package.json`.

---

# 26. Estructura sugerida

```text
src/modules/identity/authentication/
├── application/
│   ├── sign-in.ts
│   ├── sign-out.ts
│   ├── request-password-recovery.ts
│   ├── update-password.ts
│   ├── get-authenticated-user.ts
│   └── initialize-financial-profile.ts
│
├── domain/
│   ├── authenticated-user.ts
│   ├── authentication-errors.ts
│   └── authentication-provider.ts
│
├── infrastructure/
│   ├── supabase-authentication-provider.ts
│   └── supabase-session-resolver.ts
│
├── presentation/
│   ├── actions/
│   ├── components/
│   ├── schemas/
│   └── view-models/
│
├── tests/
└── index.ts
```

Solo deberán crearse las carpetas que contengan código real.

---

# 27. Rutas previstas

```text
/login
/forgot-password
/reset-password
```

Las rutas privadas estarán agrupadas dentro del segmento correspondiente de Next.js.

---

# 28. Decisiones funcionales

## AUTH-001

El MVP utilizará correo electrónico y contraseña.

## AUTH-002

Supabase Auth administrará credenciales y sesiones.

## AUTH-003

Mis Finanzas no almacenará contraseñas.

## AUTH-004

La identidad del usuario siempre se resolverá del lado servidor para operaciones financieras.

## AUTH-005

Las rutas privadas estarán protegidas.

## AUTH-006

El usuario no enviará un `userId` confiable en operaciones financieras.

## AUTH-007

La recuperación de contraseña utilizará mensajes neutrales.

## AUTH-008

El perfil financiero se inicializará de forma automática e idempotente.

## AUTH-009

No se implementarán roles durante el MVP.

## AUTH-010

La autenticación permanecerá separada de las reglas financieras.

---

# 29. Riesgos

## Sesiones incorrectamente validadas

Podrían permitir acceso no autorizado.

### Mitigación

- Validación server-side.
- Uso de las herramientas oficiales de Supabase.
- Pruebas de integración y end-to-end.

## Exposición de secretos

Podría comprometer toda la información financiera.

### Mitigación

- Variables privadas.
- Separación entre cliente y servidor.
- Revisión de imports.
- No exponer credenciales administrativas.

## Dependencia del proveedor

Supabase Auth representa una dependencia externa.

### Mitigación

- Encapsular el proveedor detrás de contratos.
- Evitar que los módulos financieros dependan directamente de Supabase.
- Mantener la identidad autenticada como un concepto propio de aplicación.

## Enumeración de usuarios

Mensajes específicos podrían revelar cuentas existentes.

### Mitigación

- Respuestas neutrales.
- Errores seguros.
- Limitación de información pública.

---

# 30. Métricas futuras

En fases posteriores podrán medirse:

- Inicios de sesión exitosos.
- Errores de inicio de sesión.
- Sesiones expiradas.
- Recuperaciones solicitadas.
- Tiempo promedio de autenticación.
- Errores del proveedor.

Estas métricas no deberán incluir información sensible.

---

# 31. Documentos relacionados

- `docs/00-product/product-vision.md`
- `docs/00-product/principles.md`
- `docs/01-domain/bounded-contexts.md`
- `docs/02-architecture/tech-stack.md`
- `docs/02-architecture/folder-structure.md`
- `docs/02-architecture/database.md`
- `docs/04-api/authentication.md`
- `docs/05-ui/login.md`

---

# 32. Impacto en el producto

Authentication permitirá que Mis Finanzas proteja la información financiera desde el primer incremento del producto.

La funcionalidad deberá sentirse simple para el usuario, aunque internamente aplique controles estrictos de sesión, aislamiento y autorización.

Su implementación servirá como base para todas las funcionalidades posteriores, ya que ninguna cuenta, transacción, categoría, presupuesto, meta, activo o pasivo podrá existir sin una identidad autenticada y validada.
