"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createRule } from "../../application/create-rule";
import { createRuleSchema } from "../schemas/create-rule-schema";

export type CreateRuleActionState = {
  error: string | null;
};

export async function createRuleAction(
  _prevState: CreateRuleActionState,
  formData: FormData,
): Promise<CreateRuleActionState> {
  const parsed = createRuleSchema.safeParse({
    matchText: formData.get("matchText"),
    categoryId: formData.get("categoryId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();
  const result = await createRule(user.userId, parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/settings/rules");
}
