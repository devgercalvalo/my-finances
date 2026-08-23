"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/infrastructure/auth/current-user";
import { archiveAccount } from "../../application/archive-account";

// El segundo parámetro (FormData) no se usa, pero el binding con `.bind(null,
// accountId)` necesita coincidir con la firma que exige `<form action={...}>`.
export async function archiveAccountAction(
  accountId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- requerido por la firma de <form action>
  _formData: FormData,
): Promise<void> {
  const user = await requireAuthenticatedUser();

  await archiveAccount(user.userId, accountId);

  revalidatePath("/accounts");
  redirect("/accounts");
}
