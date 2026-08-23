"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { deactivateBudget } from "../../application/deactivate-budget";

// El segundo parámetro (FormData) no se usa, pero el binding con
// `.bind(null, budgetId)` necesita coincidir con la firma que exige
// `<form action={...}>` (mismo patrón que `archiveAccountAction`).
export async function deactivateBudgetAction(
  budgetId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();

  await deactivateBudget(user.userId, budgetId);

  revalidatePath("/budgets");
  revalidatePath(`/budgets/${budgetId}`);
}
