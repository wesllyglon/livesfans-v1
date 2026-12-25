import { describe, expect, it } from "vitest";
import { SubscriptionStatus } from "@prisma/client";
import {
  calculateSubscriptionExpiry,
  isSubscriptionCurrentlyActive,
} from "@/modules/subscriptions/service";

describe("Individual live subscriptions lifecycle", () => {
  it("calculates 24h, 7d, and 30d expirations accurately", () => {
    const start = new Date("2026-12-23T12:00:00.000Z");

    expect(calculateSubscriptionExpiry(24, start).toISOString()).toBe(
      "2026-12-24T12:00:00.000Z"
    );
    expect(calculateSubscriptionExpiry(168, start).toISOString()).toBe(
      "2026-12-30T12:00:00.000Z"
    );
    expect(calculateSubscriptionExpiry(720, start).toISOString()).toBe(
      "2027-01-22T12:00:00.000Z"
    );
  });

  it("validates active vs expired/cancelled subscriptions", () => {
    const now = new Date("2026-12-23T12:00:00.000Z");
    const future = new Date("2026-12-24T12:00:00.000Z");
    const past = new Date("2026-12-22T12:00:00.000Z");

    expect(isSubscriptionCurrentlyActive(SubscriptionStatus.ACTIVE, future, now)).toBe(true);
    expect(isSubscriptionCurrentlyActive(SubscriptionStatus.ACTIVE, null, now)).toBe(true);
    expect(isSubscriptionCurrentlyActive(SubscriptionStatus.ACTIVE, past, now)).toBe(false);
    expect(isSubscriptionCurrentlyActive(SubscriptionStatus.CANCELLED, future, now)).toBe(false);
    expect(isSubscriptionCurrentlyActive(SubscriptionStatus.PENDING, future, now)).toBe(false);
  });
});
