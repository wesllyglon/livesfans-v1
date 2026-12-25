import { describe, expect, it } from "vitest";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/lib/security/password";

describe("Password & token security", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("LivesFans@2026");
    expect(hash).not.toBe("LivesFans@2026");
    expect(await verifyPassword("LivesFans@2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("generates random tokens and deterministic SHA-256 hashes", () => {
    const tokenA = generateSecureToken(16);
    const tokenB = generateSecureToken(16);
    expect(tokenA).toHaveLength(32);
    expect(tokenA).not.toBe(tokenB);
    expect(hashToken(tokenA)).toBe(hashToken(tokenA));
  });
});
