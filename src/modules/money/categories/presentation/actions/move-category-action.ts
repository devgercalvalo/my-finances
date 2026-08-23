"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { reorderCategories } from "../../application/reorder-categories";

/**
 * Alternativa a "arrastrar para reordenar" para dispositivos táctiles o
 * sin soporte de arrastre (docs/05-ui/categories.md, sección 5):
 * intercambia la categoría con su hermano inmediato anterior/siguiente
 * dentro del mismo nivel y mismo padre.
 *
 * `siblingIds` ya viene ordenado por `displayOrder` (ver
 * `list-categories.ts`); los tres primeros parámetros se fijan con
 * `.bind(null, categoryId, direction, siblingIds)` desde el componente.
 */
export async function moveCategoryAction(
  categoryId: string,
  direction: "up" | "down",
  siblingIds: string[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();

  const currentIndex = siblingIds.indexOf(categoryId);
  if (currentIndex === -1) {
    return;
  }

  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= siblingIds.length) {
    return;
  }

  const reordered = [...siblingIds];
  const temp = reordered[currentIndex];
  reordered[currentIndex] = reordered[targetIndex];
  reordered[targetIndex] = temp;

  await reorderCategories(user.userId, reordered);

  revalidatePath("/settings/categories");
}
