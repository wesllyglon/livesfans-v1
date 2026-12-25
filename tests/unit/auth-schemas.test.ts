import { describe, expect, it } from "vitest";
import { registerSchema } from "@/modules/authentication/schemas";

describe("Register schema validation", () => {
  const validPayload = {
    name: "Usuário Teste",
    email: "teste@livesfans.com",
    password: "StrongPassword1",
    birthDate: "1998-05-10",
    termsAccepted: true as const,
    privacyAccepted: true as const,
    ageConfirmed: true as const,
  };

  it("accepts a valid 18+ registration payload", () => {
    const parsed = registerSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
  });

  it("rejects underage users even if ageConfirmed is true", () => {
    const parsed = registerSchema.safeParse({
      ...validPayload,
      birthDate: "2012-01-01",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects weak passwords", () => {
    const parsed = registerSchema.safeParse({
      ...validPayload,
      password: "weak",
    });
    expect(parsed.success).toBe(false);
  });
});
