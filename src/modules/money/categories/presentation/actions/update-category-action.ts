"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { updateCategory } from "../../application/update-category";
import { updateCategorySchema } from "../schemas/update-category-schema";

export type UpdateCategoryActionState = {
  error: string | null;
  success?: boolean;
};

export async function updateCategoryAction(
  categoryId: string,
  _prevState: UpdateCategoryActionState,
  formData: FormData,
): Promise<UpdateCategoryActionState> {
  const parsed = updateCategorySchema.safeParse({
    name: formData.get("name"),
    icon: formData.get("icon"),
    color: formData.get("color"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await updateCategory(user.userId, categoryId, {
    name: parsed.data.name,
    icon: parsed.data.icon || null,
    color: parsed.data.color || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  revalidatePath("/settings/categories");

  return { error: null, success: true };
}
