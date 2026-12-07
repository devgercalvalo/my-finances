# Mis Finanzas

# Feature Specification

## Recordatorios de tarjetas de crédito (notificaciones push)

**Archivo:** `docs/03-features/credit-card-reminders.md`
**Versión:** 1.0
**Estado:** Aprobado — solicitado y definido por el usuario (1 de diciembre de 2026); redactado por el agente. Primer módulo del Bounded Context **Notifications** (`docs/01-domain/bounded-contexts.md`, sección 10) y primera excepción a RN-NOT-001 (`docs/03-features/notifications.md`).
**Última actualización:** 1 de diciembre de 2026

---

# 1. Objetivo

Que el usuario no olvide la fecha de corte ni la fecha límite de pago de sus tarjetas de crédito: la app le envía una notificación push al teléfono, aunque no la tenga abierta.

---

# 2. Alcance — decisiones del usuario

- Cada tarjeta (cuenta `CREDIT_CARD`, ADR-001) guarda **día de corte** y **día límite de pago** como días fijos del mes (1–31).
- Dos avisos, a partir de las **9:00 am** hora local del usuario (zona horaria de su perfil financiero):
  - **Día de corte:** "Hoy es la fecha de corte de tu tarjeta BBVA. Entra a la aplicación y valida tu saldo."
  - **3 días antes del pago:** "Tienes 3 días para pagar tu tarjeta BBVA."
- Pantalla en **Configuración → Tarjetas de crédito** (`/settings/credit-cards`): captura de días por tarjeta, próximas fechas calculadas y activación de notificaciones en el dispositivo.
- Canal: Web Push estándar (VAPID) sobre la PWA (ADR-003). Sin proveedores de terceros (Firebase, etc.).

---

# 3. Fuera de alcance

- Otros eventos de `notifications.md` (BudgetExceeded, GoalCompleted, …): siguen siendo solo señales dentro de la app.
- Hora de envío configurable, anticipación configurable o más de un aviso de pago.
- Monto a pagar en la notificación (la tarjeta no guarda saldo al corte; el aviso solo invita a revisar).
- Correo, SMS o centro de notificaciones.

---

# 4. Reglas de negocio

## RN-CCR-001

Solo las cuentas `CREDIT_CARD` pueden tener día de corte y de pago. Se capturan los dos o ninguno; dejarlos vacíos desactiva los recordatorios de esa tarjeta. Garantizado también en base de datos (`chk_financial_accounts_card_days`).

## RN-CCR-002

Si un mes no tiene el día capturado (por ejemplo, 31 en febrero), la fecha cae en el último día de ese mes.

## RN-CCR-003

Los recordatorios se envían a partir de las 9:00 hora local del usuario. Si el servidor no estuvo disponible a esa hora, se envían en la siguiente ejecución del mismo día.

## RN-CCR-004

Avisos: el día de corte, y 3 días antes del día límite de pago. Cada aviso (tarjeta + tipo + fecha) se envía **una sola vez**, aunque el proceso se ejecute varias veces (`reminder_deliveries`, restricción única). Si un envío no llega a ningún dispositivo (sin red, servicio de push caído), se reintenta en la siguiente ejecución.

## RN-CCR-005

Solo reciben avisos los usuarios con al menos un dispositivo suscrito; se envían a todos sus dispositivos. Las suscripciones que el servicio de push reporta como vencidas (404/410) se eliminan.

## RN-CCR-006

El usuario de cada operación sale de la sesión del servidor (RN-AUTH-002). El proceso programado no usa sesión: lo dispara el cron de la Pi con un secreto (`CRON_SECRET`) y el endpoint es inaccesible desde fuera (Caddy).

---

# 5. Criterios de aceptación

- **CA-CCR-001:** Con corte el día 5, el día 5 desde las 9:00 llega "Hoy es la fecha de corte de tu tarjeta …".
- **CA-CCR-002:** Con pago el día 25, el día 22 desde las 9:00 llega "Tienes 3 días para pagar tu tarjeta …"; ningún otro día.
- **CA-CCR-003:** Ejecutar el proceso varias veces el mismo día no duplica avisos.
- **CA-CCR-004:** Capturar solo uno de los dos días muestra un error y no guarda.
- **CA-CCR-005:** Tocar la notificación abre el detalle de la tarjeta en la app.
- **CA-CCR-006:** En iPhone, la activación funciona con la app instalada en la pantalla de inicio (iOS 16.4+); en Safari sin instalar, la pantalla explica cómo instalarla.

---

# 6. Diseño técnico

| Pieza                 | Ubicación                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------- |
| Días de la tarjeta    | `financial_accounts.statement_day` / `payment_due_day` (Money)                           |
| Fechas (puras)        | `src/modules/money/accounts/domain/credit-card-schedule.ts`                              |
| Suscripciones y envío | `src/modules/notifications/push/` (`push_subscriptions`, librería `web-push`)            |
| Qué aviso toca hoy    | `src/modules/notifications/credit-card-reminders/domain/due-reminders.ts`                |
| Ejecución idempotente | `run-credit-card-reminders.ts` + `reminder_deliveries`                                   |
| Disparo               | `POST /api/internal/reminders` ← `deploy/raspberry-pi/run-reminders.sh` (cron cada hora) |
| Service worker        | `public/sw.js` (solo push, sin caché — ADR-003)                                          |

Notifications solo lee Money e Identity por sus contratos públicos (`listCreditCardSchedules`, `getUserTimeZone`).

---

# 7. Documentos relacionados

- `docs/03-features/notifications.md`
- `docs/02-architecture/decisions/ADR-001-credit-card-as-account.md`
- `docs/02-architecture/decisions/ADR-003-pwa.md`
- `deploy/raspberry-pi/README.md`
