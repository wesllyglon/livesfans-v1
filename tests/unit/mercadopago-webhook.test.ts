import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyMercadoPagoWebhookSignature } from "@/services/mercadopago/client";

describe("Mercado Pago webhook signature verification", () => {
  const secret = "mp_webhook_test_secret_123";
  const requestId = "req-abc-123";
  const dataId = "987654321";
  const ts = "1700000000";

  function sign(): string {
    const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
    const v1 = crypto
      .createHmac("sha256", secret)
      .update(manifest)
      .digest("hex");
    return `ts=${ts},v1=${v1}`;
  }

  it("accepts a valid HMAC x-signature", () => {
    expect(
      verifyMercadoPagoWebhookSignature({
        signatureHeader: sign(),
        requestIdHeader: requestId,
        dataId,
        secret,
      })
    ).toBe(true);
  });

  it("rejects tampered signature or mismatched dataId", () => {
    expect(
      verifyMercadoPagoWebhookSignature({
        signatureHeader: sign(),
        requestIdHeader: requestId,
        dataId: "000000000",
        secret,
      })
    ).toBe(false);
  });
});
