import { describe, expect, it } from "vitest";
import {
  buildOtpAuthUri,
  generateTotpCode,
  generateTotpSecret,
  verifyTotpCode,
} from "@/lib/security/totp";

describe("Admin MFA TOTP (RFC 6238)", () => {
  it("generates and verifies 6-digit TOTP codes within time window", () => {
    const secret = generateTotpSecret();
    const now = 1_700_000_000_000;
    const code = generateTotpCode(secret, now);

    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code, now)).toBe(true);
    expect(verifyTotpCode(secret, code, now + 25_000)).toBe(true);
    expect(verifyTotpCode(secret, "000000", now + 120_000)).toBe(false);
  });

  it("builds valid otpauth URI", () => {
    const uri = buildOtpAuthUri({
      email: "admin@livesfans.com",
      secretBase32: "JBSWY3DPEHPK3PXP",
    });
    expect(uri).toContain("otpauth://totp/LivesFans:admin%40livesfans.com");
  });
});
