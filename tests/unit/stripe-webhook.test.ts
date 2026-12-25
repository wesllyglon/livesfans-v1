import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyStripeWebhookSignature } from "@/services/stripe/client";

describe("Stripe webhook signature verification", () => {
  const secret = "whsec_test_stripe_secret";
  const rawBody = JSON.stringify({ id: "evt_123", type: "checkout.session.completed" });
  const now = 1700000000;

  function sign(ts: number, body = rawBody): string {
    const v1 = crypto
      .createHmac("sha256", secret)
      .update(`${ts}.${body}`, "utf8")
      .digest("hex");
    return `t=${ts},v1=${v1}`;
  }

  it("accepts a valid stripe-signature within tolerance", () => {
    expect(
      verifyStripeWebhookSignature({
        rawBody,
        signatureHeader: sign(now),
        secret,
        nowSeconds: now + 60,
      })
    ).toBe(true);
  });

  it("rejects tampered body", () => {
    expect(
      verifyStripeWebhookSignature({
        rawBody: rawBody + " ",
        signatureHeader: sign(now),
        secret,
        nowSeconds: now,
      })
    ).toBe(false);
  });

  it("rejects expired timestamps outside 300s tolerance", () => {
    expect(
      verifyStripeWebhookSignature({
        rawBody,
        signatureHeader: sign(now - 600),
        secret,
        nowSeconds: now,
      })
    ).toBe(false);
  });
});
