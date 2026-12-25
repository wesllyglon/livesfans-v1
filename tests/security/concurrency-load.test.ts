import { describe, expect, it } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import {
  checkRateLimit,
  clearRateLimitBuckets,
} from "@/lib/security/rate-limit";

describe("Concurrency and burst load checks", () => {
  it("handles 50 concurrent /api/health requests cleanly", async () => {
    const responses = await Promise.all(
      Array.from({ length: 50 }, () => healthGet())
    );
    for (const res of responses) {
      expect(res.status).toBe(200);
    }
  });

  it("enforces exact rate limit under 25 concurrent burst calls", async () => {
    clearRateLimitBuckets();
    const key = "burst:test:ip";

    const results = await Promise.all(
      Array.from({ length: 25 }, () => Promise.resolve(checkRateLimit(key, 10, 60_000)))
    );

    const allowedCount = results.filter((r) => r.allowed).length;
    const blockedCount = results.filter((r) => !r.allowed).length;

    expect(allowedCount).toBe(10);
    expect(blockedCount).toBe(15);
  });
});
