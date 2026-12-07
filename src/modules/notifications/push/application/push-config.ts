import "server-only";
import webpush from "web-push";
import { serverEnv } from "@/infrastructure/config/env";

/**
 * Configuración VAPID de Web Push. Devuelve `null` si faltan las claves: la
 * función queda desactivada sin romper la app (env.ts las declara opcionales).
 */
let configured = false;

export function getPushConfig(): { publicKey: string } | null {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = serverEnv;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return null;

  if (!configured) {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    configured = true;
  }
  return { publicKey: VAPID_PUBLIC_KEY };
}
