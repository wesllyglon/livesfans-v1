import { describe, expect, it } from "vitest";
import {
  SeoApprovalStatus,
  SeoAuditSeverity,
  SeoContentStatus,
  SeoIntegrationProvider,
  SeoJobStatus,
} from "@prisma/client";
import { decryptSeoSecret, encryptSeoSecret } from "@/modules/seo/crypto";

describe("SEO Enterprise Database & Crypto (Phase 2)", () => {
  const testSecret = "super-strong-seo-encryption-secret-32chars";

  it("encrypts and decrypts integration credentials using AES-256-GCM", () => {
    const rawJson = JSON.stringify({
      accessToken: "ya29.demo-token",
      refreshToken: "1//demo-refresh",
    });

    const encrypted = encryptSeoSecret(rawJson, testSecret);
    expect(encrypted).not.toContain("ya29.demo-token");
    expect(encrypted.split(".")).toHaveLength(3);

    const decrypted = decryptSeoSecret(encrypted, testSecret);
    expect(decrypted).toBe(rawJson);
  });

  it("rejects tampered ciphertext and missing keys", () => {
    const encrypted = encryptSeoSecret("secret-value", testSecret);
    const [iv, tag, data] = encrypted.split(".");
    const tampered = `${iv}.${tag}.${data.slice(0, -2)}AA`;

    expect(() => decryptSeoSecret(tampered, testSecret)).toThrow();
    expect(() => encryptSeoSecret("abc", "short")).toThrow(
      "SEO_ENCRYPTION_KEY_MISSING"
    );
  });

  it("exposes all SEO Enterprise Prisma enums", () => {
    expect(SeoContentStatus.PUBLISHED).toBe("PUBLISHED");
    expect(SeoAuditSeverity.CRITICAL).toBe("CRITICAL");
    expect(SeoJobStatus.QUEUED).toBe("QUEUED");
    expect(SeoApprovalStatus.PENDING).toBe("PENDING");
    expect(SeoIntegrationProvider.GOOGLE_SEARCH_CONSOLE).toBe(
      "GOOGLE_SEARCH_CONSOLE"
    );
  });
});
