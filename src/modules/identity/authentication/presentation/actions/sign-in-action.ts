"use server";

import { redirect } from "next/navigation";
import { signIn } from "../../application/sign-in";
import { signInSchema } from "../schemas/sign-in-schema";

export type SignInActionState = {
  error: string | null;
};

export async function signInAction(
  _prevState: SignInActionState,
  formData: FormData,
): Promise<SignInActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Revisa tus datos e inténtalo nuevamente." };
  }

  const result = await signIn(parsed.data);

  if (!result.ok) {
    return { error: result.error.message };
  }

  redirect("/dashboard");
}
