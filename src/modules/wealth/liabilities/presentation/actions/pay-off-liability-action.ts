"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { payOffLiability } from "../../application/pay-off-liability";

export async function payOffLiabilityAction(
  liabilityId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();
  await payOffLiability(user.userId, liabilityId);
  revalidatePath("/wealth/liabilities");
  revalidatePath(`/wealth/liabilities/${liabilityId}`);
}
