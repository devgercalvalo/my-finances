# Mis Finanzas

# UI Specification

## Settings

**Archivo:** `docs/05-ui/settings.md`
**Versión:** 1.0
**Estado:** Draft
**Última actualización:** 21 de agosto de 2026

---

# 1. Objetivo

Define el layout de la pantalla de Configuración: perfil financiero, seguridad y administración de categorías.

Asume las bases de `docs/05-ui/design-system.md` y el contrato de `docs/04-api/settings.md`.

---

# 2. Pantallas cubiertas

```text
/settings
/settings/categories   (ver docs/05-ui/categories.md)
```

---

# 3. Layout

```text
┌───────────┬─────────────────────────────────┐
│ Perfil     │ Perfil                            │
│ Seguridad  │                                   │
│ Categorías │ Nombre         [____________]     │
│            │ Correo         maria@ejemplo.com   │
│            │                (no editable)       │
│            │ Moneda base    [ MXN ▾ ]           │
│            │ Zona horaria   [ America/Mexico_City ▾ ] │
│            │ Idioma/región  [ es-MX ▾ ]          │
│            │                                   │
│            │           [ Guardar cambios ]      │
└───────────┴─────────────────────────────────┘
```

Sub-navegación de tres pestañas: Perfil, Seguridad, Categorías. En móvil se colapsa a un menú desplegable o acordeón.

---

# 4. Pestaña: Perfil

Formulario descrito en la sección 3. Al guardar, se muestra una confirmación breve ("Cambios guardados") sin recargar la página completa.

## Aviso al cambiar moneda base o zona horaria

```text
Cambiar tu moneda base o zona horaria no modifica tus movimientos, saldos ni
valuaciones ya registrados. Solo afecta cómo se presentan hacia adelante.
```

Refuerza RN-SET-003 directamente en la interfaz.

---

# 5. Pestaña: Seguridad

```text
┌───────────────────────────────┐
│ Cambiar contraseña               │
│                                │
│ Nueva contraseña   [_________] │
│ Confirmar          [_________] │
│                                │
│           [ Actualizar ]        │
└───────────────────────────────┘
```

Reutiliza el mismo flujo y validaciones de `docs/05-ui/login.md` (sección 5).

---

# 6. Pestaña: Categorías

Redirige o embebe la pantalla completa de `docs/05-ui/categories.md`.

---

# 7. Estados

- **Carga:** skeleton del formulario mientras se resuelve el perfil.
- **Error de validación:** mensaje junto al campo correspondiente (moneda o zona horaria fuera de catálogo).
- **Envío:** botón deshabilitado durante el guardado.

---

# 8. Responsive

- Escritorio: navegación lateral de pestañas.
- Móvil: pestañas como menú desplegable en la parte superior.

---

# 9. Accesibilidad

- Cada pestaña es alcanzable por teclado.
- El campo de correo, aunque no editable, es visible y anunciado como solo lectura, no simplemente oculto.

---

# 10. Documentos relacionados

- `docs/03-features/settings.md`
- `docs/04-api/settings.md`
- `docs/03-features/authentication.md`
- `docs/05-ui/login.md`
- `docs/05-ui/categories.md`

---

# 11. Impacto en el producto

Configuración es una pantalla de bajo uso frecuente pero alta importancia: un mensaje claro sobre qué SÍ y qué NO cambia al ajustar moneda base o zona horaria evita que el usuario piense, erróneamente, que su historial financiero se recalculó.
