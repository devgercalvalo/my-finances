"use server";

import { redirect } from "next/navigation";
import { updatePassword } from "../../application/update-password";
import { resetPasswordSchema } from "../schemas/reset-password-schema";

export type UpdatePasswordState = {
  error: string | null;
};

export async function updatePasswordAction(
  _prevState: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos ingresados." };
  }

  const result = await updatePassword({ newPassword: parsed.data.password });

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/login");
}
