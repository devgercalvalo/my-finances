# Mis Finanzas

# API Specification

## Authentication

**Archivo:** `docs/04-api/authentication.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Este documento define el contrato técnico de Authentication: qué mecanismos usa el navegador para autenticarse, qué Server Actions expone la aplicación Next.js, y qué Route Handlers existen.

También establece, para toda la carpeta `04-api/`, las **convenciones generales** (autenticación, formato de error, paginación) que el resto de los documentos de esta carpeta referenciarán en vez de repetir.

---

# 2. Decisión de diseño: sin endpoint propio de login

Mis Finanzas **no implementa** un endpoint propio `POST /api/v1/auth/login`.

El navegador se autentica **directamente contra Supabase Auth** mediante su SDK de cliente. El correo y la contraseña nunca pasan por un servidor propio de Mis Finanzas antes de llegar a Supabase.

Esto es consecuencia directa de RN-AUTH-008 y RN-AUTH-012 (`docs/03-features/authentication.md`): la aplicación nunca almacena ni intermedia contraseñas más de lo estrictamente necesario para delegarlas al proveedor.

Lo que sí expone Mis Finanzas son:

- **Server Actions**, que envuelven al SDK de Supabase con validación, manejo de errores y efectos posteriores (como inicializar el perfil financiero).
- Un **Route Handler de callback**, requerido técnicamente por Supabase para completar flujos de confirmación de correo y recuperación de contraseña.
- Un **endpoint de lectura** (`GET /api/v1/me`) para obtener la identidad autenticada y su perfil, pensado también para un futuro cliente móvil.

---

# 3. Convenciones generales de la API (válidas para toda `04-api/`)

## 3.1 Base URL

```text
/api/v1
```

Los Route Handlers versionados viven bajo este prefijo. Los Server Actions no tienen URL pública; se invocan desde formularios y componentes del propio Next.js.

## 3.2 Autenticación

Todo endpoint bajo `/api/v1`, salvo que se indique lo contrario, requiere una sesión válida de Supabase Auth, resuelta del lado servidor a partir de las cookies de sesión.

```text
Sin sesión válida → 401 Unauthorized
```

Ningún endpoint acepta un `userId` enviado por el cliente como mecanismo de autorización (RN-AUTH-002).

## 3.3 Autorización

Cada caso de uso valida, además de la autenticación, que el recurso solicitado pertenezca al usuario autenticado.

```text
Recurso de otro usuario → 404 Not Found
```

Se utiliza `404` en vez de `403` para no confirmar la existencia de recursos ajenos.

## 3.4 Formato de error

Todas las respuestas de error siguen esta forma:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "No fue posible iniciar sesión con esas credenciales.",
    "requestId": "b7e2c1a4-..."
  }
}
```

- `code`: identificador estable en `UPPER_SNAKE_CASE`, pensado para lógica de cliente.
- `message`: mensaje seguro y comprensible, nunca un detalle técnico interno.
- `requestId`: identificador de correlación para diagnóstico en logs del servidor.

## 3.5 Códigos HTTP utilizados

| Código | Significado                                            |
| ------ | ------------------------------------------------------ |
| 200    | Operación exitosa (lectura o mutación sin creación).   |
| 201    | Recurso creado.                                        |
| 400    | Error de validación de entrada.                        |
| 401    | No autenticado.                                        |
| 404    | Recurso no encontrado o perteneciente a otro usuario.  |
| 409    | Conflicto de estado (por ejemplo, revertir dos veces). |
| 422    | Violación de una regla de negocio del dominio.         |
| 500    | Error inesperado del servidor.                         |

## 3.6 Paginación

Los endpoints de listado usan paginación por página durante el MVP:

```text
GET /api/v1/{recurso}?page=1&pageSize=25
```

Respuesta:

```json
{
  "data": [ ... ],
  "page": 1,
  "pageSize": 25,
  "totalItems": 138
}
```

## 3.7 Fechas y monedas

- Toda fecha con hora se serializa en ISO 8601 UTC (`2026-08-21T14:30:00Z`).
- Toda fecha sin hora se serializa como `YYYY-MM-DD`.
- Todo monto monetario se serializa como cadena decimal (no `number` de JavaScript), acompañado de su código de moneda ISO 4217.

```json
{
  "amount": "1850.00",
  "currency": "MXN"
}
```

Los demás documentos de `04-api/` asumen estas convenciones y solo describen lo específico de su feature.

---

# 4. Server Actions

## 4.1 `signInAction`

**Entrada**

```ts
{
  email: string;
  password: string;
}
```

**Comportamiento**

1. Valida el formato de entrada con Zod.
2. Delega la autenticación al cliente de Supabase (servidor).
3. Si es exitosa, verifica/crea el perfil financiero inicial (idempotente).
4. Redirige a `/dashboard`.

**Errores**

| Caso                   | Resultado                                      |
| ---------------------- | ---------------------------------------------- |
| Credenciales inválidas | Mensaje genérico, sin redirección.             |
| Error del proveedor    | Mensaje genérico, sin exponer detalle técnico. |

## 4.2 `signOutAction`

Invalida la sesión activa y redirige a `/login`.

## 4.3 `requestPasswordRecoveryAction`

**Entrada**

```ts
{
  email: string;
}
```

**Comportamiento**

Siempre responde con el mismo mensaje neutral (RN-AUTH-007), exista o no el correo:

```text
Si existe una cuenta asociada al correo, recibirás instrucciones para restablecer tu contraseña.
```

## 4.4 `updatePasswordAction`

**Entrada**

```ts
{
  newPassword: string;
  confirmPassword: string;
}
```

Requiere una sesión de recuperación válida (establecida por el enlace de Supabase). Valida coincidencia de contraseñas antes de delegar al proveedor.

---

# 5. Route Handlers

## 5.1 `GET /api/auth/callback`

Requerido por Supabase para completar la confirmación de correo y los enlaces de recuperación de contraseña.

**Query params:** `code` (proporcionado por Supabase).

**Comportamiento:** intercambia el código por una sesión válida y redirige a `/dashboard` o a `/reset-password`, según el flujo de origen.

No requiere sesión previa (es, precisamente, el mecanismo que la establece).

## 5.2 `GET /api/v1/me`

Devuelve la identidad autenticada junto con su perfil financiero. Pensado tanto para uso interno como para un futuro cliente (por ejemplo, una aplicación móvil).

**Autenticación:** requerida.

**Respuesta 200**

```json
{
  "userId": "3f2e6b10-...",
  "email": "maria@ejemplo.com",
  "displayName": "María López",
  "baseCurrency": "MXN",
  "locale": "es-MX",
  "timeZone": "America/Mexico_City"
}
```

**Errores**

| Código | Caso               |
| ------ | ------------------ |
| 401    | Sin sesión válida. |

---

# 6. Reglas de negocio aplicadas

Este contrato aplica directamente RN-AUTH-001 a RN-AUTH-012 de `docs/03-features/authentication.md`. En particular:

- Ningún endpoint acepta un `userId` de cliente (RN-AUTH-002).
- Los errores nunca revelan si un correo está registrado (RN-AUTH-006, RN-AUTH-007).
- El perfil financiero se crea de forma idempotente en el primer inicio de sesión exitoso (RN-AUTH-009).

---

# 7. Ejemplo de flujo completo

```text
Navegador
   │
   ▼
Supabase JS SDK (credenciales, nunca tocan nuestro servidor como texto plano expuesto)
   │
   ▼
Supabase Auth valida y emite cookies de sesión
   │
   ▼
signInAction (servidor) valida sesión, inicializa perfil si no existe
   │
   ▼
Redirección a /dashboard
   │
   ▼
Cualquier lectura posterior (GET /api/v1/me, Server Components)
resuelve la sesión desde las cookies, del lado servidor
```

---

# 8. Documentos relacionados

- `docs/03-features/authentication.md`
- `docs/02-architecture/tech-stack.md`
- `docs/02-architecture/folder-structure.md`
- `docs/05-ui/login.md`

---

# 9. Impacto en el producto

Este contrato garantiza que ninguna operación financiera pueda ejecutarse sin una identidad validada del lado servidor, y que las convenciones aquí definidas (errores, paginación, formato monetario) sean consistentes en toda la superficie de API de Mis Finanzas.
