"use server";

import { z } from "zod";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import {
  savePushSubscription,
  sendPushToUser,
} from "../../application/push-subscriptions";

// Forma de `PushSubscription.toJSON()` en el navegador. El usuario sale
// siempre de la sesión del servidor, nunca del cliente (RN-AUTH-002).
const subscriptionSchema = z.object({
  endpoint: z.string().url().max(2048),
  keys: z.object({
    p256dh: z.string().min(1).max(512),
    auth: z.string().min(1).max(512),
  }),
});

export async function subscribePushAction(
  subscription: unknown,
): Promise<{ ok: boolean }> {
  const parsed = subscriptionSchema.safeParse(subscription);
  if (!parsed.success) return { ok: false };

  const user = await requireAuthenticatedUser();
  await savePushSubscription(user.userId, {
    endpoint: parsed.data.endpoint,
    p256dh: parsed.data.keys.p256dh,
    auth: parsed.data.keys.auth,
  });
  return { ok: true };
}

export async function sendTestPushAction(): Promise<{ delivered: number }> {
  const user = await requireAuthenticatedUser();
  const delivered = await sendPushToUser(user.userId, {
    title: "Mis Finanzas",
    body: "Las notificaciones funcionan en este dispositivo.",
    url: "/settings/credit-cards",
    tag: "test",
  });
  return { delivered };
}
