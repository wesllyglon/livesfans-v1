import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  clearRateLimitBuckets,
} from "@/lib/security/rate-limit";

describe("Rate limiter (LivesFans Shield)", () => {
  it("blocks requests exceeding maxRequests in window", () => {
    clearRateLimitBuckets();
    const key = "login:127.0.0.1";

    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);

    const fourth = checkRateLimit(key, 3, 60_000);
    expect(fourth.allowed).toBe(false);
    expect(fourth.remaining).toBe(0);
  });
});
