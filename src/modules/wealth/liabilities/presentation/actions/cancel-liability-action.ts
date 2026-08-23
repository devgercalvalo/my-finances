"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { cancelLiability } from "../../application/cancel-liability";

export async function cancelLiabilityAction(
  liabilityId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();
  await cancelLiability(user.userId, liabilityId);
  revalidatePath("/wealth/liabilities");
  revalidatePath(`/wealth/liabilities/${liabilityId}`);
}
