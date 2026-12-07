#!/usr/bin/env bash
# Crea un usuario en Auth (no hay registro público). Ejecutar en la Pi:
#   /opt/my-finances/create-user.sh correo@ejemplo.com
# Pide la contraseña sin mostrarla.
set -euo pipefail
EMAIL="$1"
read -rsp "Contraseña para $EMAIL: " PASS; echo
set -a; . /opt/my-finances/.env; set +a
BODY=$(EMAIL="$EMAIL" PASS="$PASS" node -e 'console.log(JSON.stringify({email:process.env.EMAIL,password:process.env.PASS,email_confirm:true}))')
curl -fsS -X POST http://127.0.0.1:9999/admin/users \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" -H "Content-Type: application/json" \
  -d "$BODY" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const u=JSON.parse(s);console.log("Usuario creado:",u.email,u.id)})'
