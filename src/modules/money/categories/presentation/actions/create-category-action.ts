"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { createCategory } from "../../application/create-category";
import { createCategorySchema } from "../schemas/create-category-schema";

export type CreateCategoryActionState = {
  error: string | null;
};

export async function createCategoryAction(
  _prevState: CreateCategoryActionState,
  formData: FormData,
): Promise<CreateCategoryActionState> {
  const parsed = createCategorySchema.safeParse({
    name: formData.get("name"),
    categoryType: formData.get("categoryType"),
    // Cuando se crea una categoría raíz, el input `parentCategoryId` ni
    // siquiera se renderiza (ver CreateCategoryForm) — formData.get()
    // devuelve `null`, no `undefined`, y el esquema solo acepta "" o un
    // UUID. Se normaliza aquí antes de validar.
    parentCategoryId: formData.get("parentCategoryId") ?? "",
    icon: formData.get("icon") ?? "",
    color: formData.get("color") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const user = await requireAuthenticatedUser();

  const result = await createCategory(user.userId, {
    name: parsed.data.name,
    categoryType: parsed.data.categoryType,
    parentCategoryId: parsed.data.parentCategoryId || null,
    icon: parsed.data.icon || null,
    color: parsed.data.color || null,
  });

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/settings/categories");
}
