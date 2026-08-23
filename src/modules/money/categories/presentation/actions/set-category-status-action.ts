"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { setCategoryStatus } from "../../application/set-category-status";

export async function setCategoryStatusAction(
  categoryId: string,
  status: "ACTIVE" | "INACTIVE",
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();

  await setCategoryStatus(user.userId, categoryId, status);

  revalidatePath("/settings/categories");
}
