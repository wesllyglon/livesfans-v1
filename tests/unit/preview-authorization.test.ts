import { describe, expect, it } from "vitest";
import { computeRemainingSeconds } from "@/modules/previews/service";

describe("Server-side 60s preview clock", () => {
  it("returns exact remaining seconds on page reload without resetting", () => {
    const startedAt = new Date("2026-12-23T18:00:00.000Z");
    const expiresAt = new Date(startedAt.getTime() + 60_000);
    const reloadAt = new Date(startedAt.getTime() + 25_000);

    expect(computeRemainingSeconds(expiresAt, reloadAt)).toBe(35);
  });

  it("returns 0 when preview window has expired", () => {
    const startedAt = new Date("2026-12-23T18:00:00.000Z");
    const expiresAt = new Date(startedAt.getTime() + 60_000);
    const afterExpiry = new Date(startedAt.getTime() + 61_000);

    expect(computeRemainingSeconds(expiresAt, afterExpiry)).toBe(0);
  });
});
