# Despliegue en Raspberry Pi

Stack ligero (arquitectura "B"): de Supabase solo se usa Auth, así que en la Pi
corren únicamente **Postgres 17 + GoTrue (Supabase Auth) + Caddy** en Docker, y
la app Next.js como servicio systemd. Probado en una Raspberry Pi 3B+ (1 GB RAM,
Debian 13 de 64 bits).

```
navegador ──► Caddy :80 ─┬─ /auth/v1/* ─► GoTrue 127.0.0.1:9999 ─┐
                         └─ resto ──────► Next.js 127.0.0.1:3000 ─┴─► Postgres 127.0.0.1:5432
```

| Archivo               | Para qué                                                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker-compose.yml`  | Postgres (ajustado a 1 GB), GoTrue sin registro público ni SMTP, Caddy                                                                                   |
| `init-db.sh`          | Crea rol y esquema `auth` para GoTrue (solo al inicializar el volumen)                                                                                   |
| `Caddyfile`           | Proxy HTTP de red local                                                                                                                                  |
| `my-finances.service` | Unidad systemd de la app (`node server.js`, heap 256 MB)                                                                                                 |
| `deploy.sh`           | Compila en tu máquina, copia a la Pi, migra y reinicia                                                                                                   |
| `drizzle.config.ts`   | Igual al de la raíz pero con `DATABASE_URL` del entorno (túnel SSH)                                                                                      |
| `backup.sh`           | `pg_dump` diario (cron 03:15), conserva 14                                                                                                               |
| `create-user.sh`      | Alta de usuarios vía API admin de GoTrue (no hay registro público)                                                                                       |
| `run-reminders.sh`    | Recordatorios de tarjetas (cron cada hora, `5 * * * *`); la app decide qué enviar                                                                        |
| `stack.env`           | **Secretos, no versionado.** `PUBLIC_URL`, contraseñas, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, claves VAPID y `CRON_SECRET` (notificaciones push) |

En la Pi todo vive en `/opt/my-finances/` (`.env` = copia de `stack.env`,
`app.env`, `app/`, `backups/`), salvo los datos.

## Datos en la memoria USB

Desde el 6 de diciembre de 2026, los datos de Postgres y Caddy viven en una
memoria USB (Kingston DataTraveler Exodia M de 128 GB, ext4, etiqueta
`misfinanzas`) montada en `/mnt/datos`. La SD solo guarda el sistema.

- `DATA_DIR=/mnt/datos` en `/opt/my-finances/.env` (`docker-compose.yml` lo usa).
  **Agregarlo también a `stack.env`** si se vuelve a copiar como `.env`.
- `/etc/fstab` la monta por UUID con `nofail`: la Pi arranca aunque falte la USB.
- Si falta la USB, la app no arranca en vez de crear una base vacía en la SD:
  `/etc/systemd/system/docker.service.d/10-mnt-datos.conf`
  (`RequiresMountsFor=/mnt/datos`), y la carpeta `/mnt/datos` sin montar es
  inmutable (`chattr +i`).
- Para retirarla: `sudo systemctl stop my-finances && docker compose down && sudo umount /mnt/datos`.
- `/opt/my-finances/data/` conserva la copia de antes del cambio y se puede borrar
  cuando ya no haga falta.

## Operación diaria

- **Desplegar una nueva versión** (desde la raíz del repo, con tu llave SSH cargada en el agente):
  `deploy/raspberry-pi/deploy.sh`
- **Crear un usuario** (en la Pi): `/opt/my-finances/create-user.sh correo@ejemplo.com`
- **Logs**: `journalctl -u my-finances -f` · `cd /opt/my-finances && docker compose logs -f auth`
- **Recordatorios de tarjetas**: `tail /opt/my-finances/reminders.log` (una línea por ejecución,
  con cuántos avisos se enviaron). `/api/internal/*` solo responde desde la propia Pi.
- **Restaurar un respaldo**:
  `gunzip -c backups/<archivo>.sql.gz | docker compose exec -T db psql -U postgres -d postgres`

## Acceso

| Desde           | URL                                                                  |
| --------------- | -------------------------------------------------------------------- |
| Red local       | `http://192.168.1.11`                                                |
| Cualquier lugar | `https://mis-finanzas.tailea4769.ts.net` (dispositivo con Tailscale) |

Acceso remoto con **Tailscale**, sin abrir puertos del router: la Pi está en el
tailnet como `mis-finanzas` y `tailscale serve --bg http://127.0.0.1:80` publica
Caddy por HTTPS **solo dentro del tailnet** (certificado de Let's Encrypt que
Tailscale emite y renueva). Configuración persistente: sobrevive reinicios.

- Ver estado: `tailscale status` · `tailscale serve status`
- Quitar el acceso HTTPS: `sudo tailscale serve --https=443 off`
- En la consola de Tailscale: MagicDNS + HTTPS Certificates activados y
  "Disable key expiry" en la Pi (si no, se desconecta cada 180 días).

## Por qué así

- **Se compila fuera de la Pi** (`output: "standalone"` en `next.config.ts`): `next build` no cabe en 1 GB.
- **Cualquier URL de acceso funciona sin recompilar**: el navegador nunca llama a
  GoTrue directamente (login/logout son Server Actions), así que la app sirve igual
  por la IP local o por Tailscale. `NEXT_PUBLIC_SUPABASE_URL` se compila como
  `http://127.0.0.1` (Caddy en la propia Pi): solo la usa el servidor para hablar
  con GoTrue, así que la Pi funciona en cualquier red aunque cambie su IP local.
  Debe valer lo mismo al compilar y en `app.env`: el nombre de la cookie de sesión
  se deriva de ella y `proxy.ts` usa el valor compilado.
- **Sin SMTP**: "Olvidé mi contraseña" no envía correos. Para habilitarlo, agregar las
  variables `GOTRUE_SMTP_*` al servicio `auth`.
- **Alimentación**: la Pi 3B+ necesita una fuente de 5.1 V / 2.5 A. Con bajo voltaje
  se reinicia sola y corrompe lo que estaba escribiendo (ya pasó durante la instalación).
  Verificar con `vcgencmd get_throttled` (debe ser `0x0`).
