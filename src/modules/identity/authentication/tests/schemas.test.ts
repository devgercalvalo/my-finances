import { describe, expect, it } from "vitest";
import { signInSchema } from "../presentation/schemas/sign-in-schema";
import { forgotPasswordSchema } from "../presentation/schemas/forgot-password-schema";
import { resetPasswordSchema } from "../presentation/schemas/reset-password-schema";

describe("signInSchema", () => {
  it("acepta correo y contraseña válidos", () => {
    const result = signInSchema.safeParse({
      email: "maria@ejemplo.com",
      password: "s3cr3t",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un correo con formato inválido", () => {
    const result = signInSchema.safeParse({
      email: "no-es-un-correo",
      password: "s3cr3t",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una contraseña vacía", () => {
    const result = signInSchema.safeParse({ email: "maria@ejemplo.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("forgotPasswordSchema", () => {
  it("acepta un correo válido", () => {
    expect(forgotPasswordSchema.safeParse({ email: "maria@ejemplo.com" }).success).toBe(
      true,
    );
  });

  it("rechaza un correo vacío", () => {
    expect(forgotPasswordSchema.safeParse({ email: "" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("acepta contraseñas coincidentes de longitud suficiente", () => {
    const result = resetPasswordSchema.safeParse({
      password: "nueva-clave",
      confirmPassword: "nueva-clave",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza contraseñas que no coinciden (RN-AUTH, sección 11)", () => {
    const result = resetPasswordSchema.safeParse({
      password: "nueva-clave",
      confirmPassword: "otra-clave",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una contraseña demasiado corta", () => {
    const result = resetPasswordSchema.safeParse({
      password: "abc",
      confirmPassword: "abc",
    });
    expect(result.success).toBe(false);
  });
});
