#!/usr/bin/env bash
# Compila Mis Finanzas en esta máquina y la publica en la Raspberry Pi.
# Uso: deploy/raspberry-pi/deploy.sh   (desde la raíz del repo)
# Requiere deploy/raspberry-pi/stack.env (secretos, no versionado) y acceso SSH.
set -euo pipefail
cd "$(dirname "$0")/../.."
HERE=deploy/raspberry-pi
PI="${PI_HOST:-gera@192.168.1.11}"
set -a; . "$HERE/stack.env"; set +a

# NEXT_PUBLIC_* se incrustan en el bundle al compilar: deben apuntar a la URL
# con la que el navegador llega a la Pi. Si cambia (p. ej. Tailscale), recompilar.
# El navegador nunca llama a GoTrue (login/logout son Server Actions): esta URL
# solo la usa el servidor dentro de la Pi, vía Caddy en localhost. Así la app
# funciona en cualquier red sin depender de la IP local de la Pi.
export NEXT_PUBLIC_SUPABASE_URL="http://127.0.0.1"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY"
export SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY"
export DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@127.0.0.1:5432/postgres"

pnpm build

# Ensamblar el paquete standalone (Next no copia static/public por sí solo).
OUT=.next/standalone
rm -rf "$OUT/.next/static" "$OUT/public"
cp -R .next/static "$OUT/.next/static"
[ -d public ] && cp -R public "$OUT/public"

cat > "$HERE/app.env" <<ENV
DATABASE_URL=$DATABASE_URL
NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY
VAPID_PUBLIC_KEY=$VAPID_PUBLIC_KEY
VAPID_PRIVATE_KEY=$VAPID_PRIVATE_KEY
VAPID_SUBJECT=$VAPID_SUBJECT
CRON_SECRET=$CRON_SECRET
ENV
chmod 600 "$HERE/app.env"

rsync -az --delete --exclude ".env*" "$OUT/" "$PI:/opt/my-finances/app/"
rsync -az "$HERE/run-reminders.sh" "$HERE/Caddyfile" "$PI:/opt/my-finances/"
chmod 600 "$HERE/app.env"; rsync -az "$HERE/app.env" "$PI:/opt/my-finances/app.env"

# Migraciones de Drizzle vía túnel SSH al Postgres de la Pi (solo escucha en 127.0.0.1).
ssh -f -o ExitOnForwardFailure=yes -L 54329:127.0.0.1:5432 "$PI" sleep 20
DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@127.0.0.1:54329/postgres" \
  pnpm exec drizzle-kit migrate --config "$HERE/drizzle.config.ts"

# El Caddyfile está montado como archivo: rsync lo reemplaza (nuevo inodo) y el
# contenedor seguiría viendo el anterior hasta reiniciarse.
ssh "$PI" "cd /opt/my-finances && docker compose restart caddy && sudo systemctl restart my-finances && systemctl is-active my-finances"
echo "Listo: $PUBLIC_URL"
