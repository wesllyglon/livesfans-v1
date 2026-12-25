import { describe, expect, it } from "vitest";
import { sanitizeAndValidateChatContent } from "@/modules/chat/antispam";

describe("Chat antispam filter", () => {
  it("allows clean messages and emojis", () => {
    const res = sanitizeAndValidateChatContent("Adorei a live! 🔥💜");
    expect(res.valid).toBe(true);
    expect(res.sanitized).toBe("Adorei a live! 🔥💜");
  });

  it("blocks external URLs and domains", () => {
    expect(sanitizeAndValidateChatContent("Acesse https://spam.com").valid).toBe(
      false
    );
    expect(sanitizeAndValidateChatContent("entra em www.site.br").valid).toBe(
      false
    );
  });

  it("blocks repeated character floods", () => {
    expect(sanitizeAndValidateChatContent("aaaaaaaaaaaaa").valid).toBe(false);
  });
});
