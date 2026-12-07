# ADR-003

# Progressive Web App sobre la misma aplicación Next.js

**Archivo:** `docs/02-architecture/decisions/ADR-003-pwa.md`

**Estado:** Aprobado

**Fecha:** 29 de noviembre de 2026

**Autor:** Mis Finanzas (decisión solicitada por el usuario; redactada por el agente)

---

# Contexto

`docs/06-ideas/mobile-app.md` deja abierta la forma de ofrecer Mis Finanzas en el
teléfono (nativo, React Native o una PWA sobre la misma aplicación Next.js) y pide
resolverlo con una decisión de arquitectura explícita "cuando llegue el momento".

Ese momento llegó: la aplicación ya corre en una Raspberry Pi propia
(`deploy/raspberry-pi/README.md`), es accesible desde cualquier lugar vía Tailscale
con HTTPS, y el uso principal pasó a ser desde el iPhone del usuario.

---

# Decisión

Mis Finanzas se ofrece en el teléfono como **PWA instalable** de la misma aplicación
web. No hay una segunda base de código ni un segundo cliente:

- `src/app/manifest.ts` (convención de Next.js): nombre, colores, `display: standalone`,
  `start_url: /dashboard` e íconos (`public/icons/`, más `src/app/apple-icon.png`).
- `appleWebApp` y `themeColor` en `src/app/layout.tsx` para iOS.
- `src/proxy.ts` deja públicos `manifest.webmanifest` y los íconos (el sistema los
  descarga sin cookies de sesión).
- Botón "‹ Atrás" en la barra superior del teléfono para subpantallas, porque en modo
  standalone no existe el "atrás" del navegador.

## Sin service worker (por ahora)

No se agrega service worker ni modo offline:

- No es requisito para instalar la app (guía de PWA de Next.js 16).
- Todo dato financiero se calcula en el servidor en tiempo real (saldos derivados,
  consumo de presupuestos — ADR-002). Servir pantallas desde caché mostraría cifras
  viejas como si fueran actuales, contra `docs/05-ui/design-system.md` (sección 9.1:
  "ninguna pantalla financiera muestra datos parcialmente cargados como si fueran
  definitivos").
- Evita guardar información financiera en el almacenamiento del dispositivo.

## Actualización (1 de diciembre de 2026): service worker solo para push

Para los recordatorios de tarjetas (`docs/03-features/credit-card-reminders.md`) se
agregó `public/sw.js`, que **solo** recibe notificaciones push y abre la pantalla al
tocarlas. Mantiene la decisión anterior: no tiene listener `fetch` ni usa Cache Storage,
así que nada financiero se guarda en el dispositivo. Se sirve sin caché
(`next.config.ts`) y es público en `proxy.ts`.

---

# Consecuencias

- Los riesgos de `docs/06-ideas/mobile-app.md` (dos superficies de cliente, dos ciclos
  de release, contrato de API sin validar) no aplican: es la misma aplicación.
- La PWA queda ligada a la URL desde la que se instala. Debe instalarse desde la URL
  de Tailscale (`https://…ts.net`), que funciona dentro y fuera de casa; la instalada
  desde la IP local solo funcionaría en la red de casa.
- Sin conexión la app no abre (muestra el error del sistema). Es aceptable: sin el
  servidor tampoco hay datos confiables que mostrar.
