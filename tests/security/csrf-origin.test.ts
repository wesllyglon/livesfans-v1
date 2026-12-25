import { describe, expect, it } from "vitest";
import { isTrustedMutationOrigin } from "@/lib/security/csrf";

describe("CSRF origin validation", () => {
  it("allows matching Origin and Host", () => {
    expect(
      isTrustedMutationOrigin({
        originHeader: "https://livesfans.com",
        hostHeader: "livesfans.com",
      })
    ).toBe(true);
  });

  it("blocks mismatched Origin", () => {
    expect(
      isTrustedMutationOrigin({
        originHeader: "https://evil-attacker.com",
        hostHeader: "livesfans.com",
      })
    ).toBe(false);
  });
});
