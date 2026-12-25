import { describe, expect, it } from "vitest";
import { validateSafeExternalUrl } from "@/lib/security/url-validator";

describe("Anti-SSRF URL validator", () => {
  it("allows valid public HTTPS URLs", () => {
    expect(
      validateSafeExternalUrl("https://cdn.example.com/streams/live.m3u8").valid
    ).toBe(true);
  });

  it("blocks non-HTTPS protocols", () => {
    expect(
      validateSafeExternalUrl("http://cdn.example.com/streams/live.m3u8").valid
    ).toBe(false);
    expect(validateSafeExternalUrl("file:///etc/passwd").valid).toBe(false);
    expect(validateSafeExternalUrl("javascript:alert(1)").valid).toBe(false);
  });

  it("blocks localhost, cloud metadata and private IP ranges", () => {
    const blocked = [
      "https://localhost/stream.m3u8",
      "https://127.0.0.1/stream.m3u8",
      "https://169.254.169.254/latest/meta-data",
      "https://10.0.0.5/live.m3u8",
      "https://192.168.1.10/live.m3u8",
      "https://172.16.5.2/live.m3u8",
      "https://[::1]/live.m3u8",
      "https://service.internal/live.m3u8",
      "https://admin:secret@cdn.example.com/live.m3u8",
    ];

    for (const url of blocked) {
      expect(validateSafeExternalUrl(url).valid).toBe(false);
    }
  });
});
