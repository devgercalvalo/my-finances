#!/usr/bin/env bash
# Dispara los recordatorios de tarjetas (docs/03-features/credit-card-reminders.md).
# Cron en la Pi, cada hora:  5 * * * * /opt/my-finances/run-reminders.sh
# La app decide qué enviar (desde las 9:00 locales, una sola vez por aviso),
# así que correrlo de más nunca duplica notificaciones.
set -euo pipefail
SECRET=$(grep '^CRON_SECRET=' /opt/my-finances/app.env | cut -d= -f2-)
echo "$(date -Is) $(curl -fsS -X POST -H "Authorization: Bearer $SECRET" \
  http://127.0.0.1:3000/api/internal/reminders)"
