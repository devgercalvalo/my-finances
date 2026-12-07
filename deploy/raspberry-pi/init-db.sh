#!/bin/sh
# Se ejecuta una sola vez, al inicializar el volumen de Postgres.
# Prepara el rol y el esquema `auth` que GoTrue espera (en Supabase los crea
# la imagen supabase/postgres; aquí usamos postgres oficial, más ligera).
set -e
psql -v ON_ERROR_STOP=1 -U postgres -d postgres <<SQL
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE ROLE supabase_auth_admin LOGIN NOINHERIT CREATEROLE PASSWORD '${AUTH_DB_PASSWORD}';
CREATE SCHEMA auth AUTHORIZATION supabase_auth_admin;
GRANT CREATE ON DATABASE postgres TO supabase_auth_admin;
ALTER ROLE supabase_auth_admin SET search_path = auth;
SQL
