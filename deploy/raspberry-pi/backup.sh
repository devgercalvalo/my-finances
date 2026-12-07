#!/usr/bin/env bash
# Respaldo diario de Postgres (incluye esquemas public y auth). Lo ejecuta cron
# en la Pi: 15 3 * * * /opt/my-finances/backup.sh
# Conserva los últimos 14 respaldos en BACKUP_DIR.
set -euo pipefail
BACKUP_DIR="${BACKUP_DIR:-/opt/my-finances/backups}"
mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/my-finances-$(date +%Y%m%d-%H%M%S).sql.gz"
docker compose -f /opt/my-finances/docker-compose.yml exec -T db \
  pg_dump -U postgres -d postgres --clean --if-exists | gzip > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
ls -1t "$BACKUP_DIR"/my-finances-*.sql.gz | tail -n +15 | xargs -r rm --
echo "Respaldo: $FILE"
