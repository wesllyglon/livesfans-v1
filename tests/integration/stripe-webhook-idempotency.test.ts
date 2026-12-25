import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/services/stripe/client", () => ({
  verifyStripeWebhookSignature: vi.fn().mockReturnValue(true),
}));

vi.mock("@/modules/payments/stripe-service", () => ({
  processStripeWebhookEvent: vi
    .fn()
    .mockResolvedValueOnce({
      duplicate: false,
      processed: true,
      type: "checkout.session.completed",
    })
    .mockResolvedValueOnce({ duplicate: true, processed: false }),
}));

import { POST } from "@/app/api/webhooks/stripe/route";

describe("POST /api/webhooks/stripe idempotency", () => {
  it("deduplicates repeated Stripe webhook events", async () => {
    const body = JSON.stringify({
      id: "evt_stripe_1",
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_1" } },
    });

    const res1 = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        body,
      })
    );
    expect(res1.status).toBe(200);
    expect(await res1.json()).toEqual({
      duplicate: false,
      processed: true,
      type: "checkout.session.completed",
    });

    const res2 = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        body,
      })
    );
    expect(res2.status).toBe(200);
    expect(await res2.json()).toEqual({
      duplicate: true,
      processed: false,
    });
  });
});
