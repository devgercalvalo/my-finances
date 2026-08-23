"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { deleteRule } from "../../application/delete-rule";

// El segundo parámetro (FormData) no se usa, pero el binding con
// `.bind(null, ruleId)` necesita coincidir con la firma de `<form action>`.
export async function deleteRuleAction(
  ruleId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();

  await deleteRule(user.userId, ruleId);

  revalidatePath("/settings/rules");
}
