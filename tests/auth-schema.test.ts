import { describe, it, expect } from "vitest";
import { loginSchema, registerSchema } from "@/schemas/auth";

describe("auth schemas", () => {
  it("rejects an invalid email on login", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "secret" });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords on register", () => {
    const result = registerSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "password123",
      confirmPassword: "different123",
      acceptTerms: true,
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "password123",
      confirmPassword: "password123",
      acceptTerms: true,
    });
    expect(result.success).toBe(true);
  });
});
