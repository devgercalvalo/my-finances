# Mis Finanzas

# UI Specification

## Login

**Archivo:** `docs/05-ui/login.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define la interfaz de las pantallas públicas de autenticación: inicio de sesión, recuperación de contraseña y restablecimiento de contraseña.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/authentication.md`.

---

# 2. Pantallas cubiertas

```text
/login
/forgot-password
/reset-password
```

---

# 3. `/login`

## Layout

```text
┌───────────────────────────────┐
│           Logo                │
│                                │
│   Correo electrónico           │
│   [__________________]        │
│                                │
│   Contraseña                   │
│   [__________________]        │
│                                │
│   [   Iniciar sesión   ]       │
│                                │
│   ¿Olvidaste tu contraseña?    │
└───────────────────────────────┘
```

## Componentes

- `Input` (correo, contraseña con opción de mostrar/ocultar).
- `Button` primario ("Iniciar sesión").
- Enlace de texto a `/forgot-password`.

## Estados

- **Inicial:** formulario vacío, botón habilitado.
- **Envío:** botón deshabilitado, indicador de carga, sin doble envío (`docs/03-features/authentication.md`, sección 12).
- **Error:** mensaje genérico sobre el formulario ("No fue posible iniciar sesión. Revisa tus datos e inténtalo nuevamente."), foco regresa al campo de correo.
- **Éxito:** redirección a `/dashboard`.

---

# 4. `/forgot-password`

## Layout

```text
┌───────────────────────────────┐
│   Recuperar contraseña         │
│                                │
│   Correo electrónico           │
│   [__________________]        │
│                                │
│   [   Enviar instrucciones  ]  │
└───────────────────────────────┘
```

## Estados

- **Éxito (siempre, exista o no el correo):** mensaje neutral (RN-AUTH-007):

```text
Si existe una cuenta asociada al correo, recibirás instrucciones para restablecer tu contraseña.
```

---

# 5. `/reset-password`

Accesible únicamente mediante el enlace enviado por correo.

## Layout

```text
┌───────────────────────────────┐
│   Nueva contraseña             │
│                                │
│   Contraseña                   │
│   [__________________]        │
│                                │
│   Confirmar contraseña         │
│   [__________________]        │
│                                │
│   [   Guardar contraseña   ]   │
└───────────────────────────────┘
```

## Estados

- **Error de enlace inválido/expirado:** mensaje explícito, con opción de volver a solicitar recuperación.
- **Éxito:** redirección a `/login` o `/dashboard`, según el flujo activo de Supabase.

---

# 6. Validaciones visibles

- Correo: formato inválido se muestra junto al campo, no como alerta general.
- Confirmación de contraseña: error visible si no coincide con la nueva contraseña, antes de enviar el formulario cuando sea posible.

---

# 7. Accesibilidad

- Etiquetas visibles para todos los campos (no solo placeholder).
- Navegación completa por teclado.
- El foco se mueve al primer error tras un intento fallido.
- El estado de carga se anuncia para lectores de pantalla (`docs/03-features/authentication.md`, sección 23).

---

# 8. Responsive

El formulario mantiene un ancho legible centrado en escritorio y ocupa el ancho disponible en móvil, sin scroll horizontal (`docs/03-features/authentication.md`, sección 24).

---

# 9. Documentos relacionados

- `docs/03-features/authentication.md`
- `docs/04-api/authentication.md`
- `docs/05-ui/design-system.md`
- `docs/05-ui/navigation.md`

---

# 10. Impacto en el producto

Estas pantallas son la primera impresión de Mis Finanzas. Su simplicidad y sus mensajes claros (nunca técnicos) marcan el tono del resto de la aplicación.
