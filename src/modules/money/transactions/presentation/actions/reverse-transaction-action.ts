"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { reverseTransaction } from "../../application/reverse-transaction";
import { reverseTransactionSchema } from "../schemas/reverse-transaction-schema";

export type ReverseTransactionActionState = {
  error: string | null;
  success?: boolean;
};

/**
 * `transactionId` se pasa mediante `.bind(null, transactionId)` desde el
 * componente cliente (docs/02-architecture/folder-structure.md, sección
 * 34), siguiendo el mismo patrón que `updateCategoryAction`.
 */
export async function reverseTransactionAction(
  transactionId: string,
  _prevState: ReverseTransactionActionState,
  formData: FormData,
): Promise<ReverseTransactionActionState> {
  const parsed = reverseTransactionSchema.safeParse({
    reason: formData.get("reason") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await reverseTransaction(
    user.userId,
    transactionId,
    parsed.data.reason || null,
  );

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/transactions");
  revalidatePath(`/transactions/${transactionId}`);

  return { error: null, success: true };
}
