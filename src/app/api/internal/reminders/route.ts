import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/infrastructure/config/env";
import { runCreditCardReminders } from "@/modules/notifications/credit-card-reminders";

/**
 * POST /api/internal/reminders — dispara los recordatorios de tarjetas
 * (docs/03-features/credit-card-reminders.md). Lo llama el cron de la Pi
 * cada hora directo a 127.0.0.1:3000; Caddy bloquea /api/internal/* desde
 * fuera (deploy/raspberry-pi/Caddyfile). Además exige `Authorization:
 * Bearer <CRON_SECRET>`; sin CRON_SECRET configurado, el endpoint no existe.
 * No usa sesión: recorre a todos los usuarios con dispositivos suscritos.
 */
export async function POST(request: NextRequest) {
  const secret = serverEnv.CRON_SECRET;
  if (!secret || !isAuthorized(request.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const summary = await runCreditCardReminders();
  return NextResponse.json(summary);
}

function isAuthorized(header: string | null, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header ?? "");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
