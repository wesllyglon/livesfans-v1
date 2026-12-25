import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/services/mercadopago/client", () => ({
  verifyMercadoPagoWebhookSignature: vi.fn().mockReturnValue(true),
}));

vi.mock("@/modules/payments/mercadopago-service", () => ({
  processMercadoPagoWebhookEvent: vi
    .fn()
    .mockResolvedValueOnce({ duplicate: false, processed: true, status: "approved" })
    .mockResolvedValueOnce({ duplicate: true, processed: false }),
}));

import { POST } from "@/app/api/webhooks/mercadopago/route";

describe("POST /api/webhooks/mercadopago idempotency", () => {
  it("processes first event and deduplicates repeated webhook", async () => {
    const payload = { id: "evt_1", type: "payment", data: { id: "12345" } };

    const req1 = new NextRequest("http://localhost:3000/api/webhooks/mercadopago", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const res1 = await POST(req1);
    expect(res1.status).toBe(200);
    expect(await res1.json()).toEqual({
      duplicate: false,
      processed: true,
      status: "approved",
    });

    const req2 = new NextRequest("http://localhost:3000/api/webhooks/mercadopago", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const res2 = await POST(req2);
    expect(res2.status).toBe(200);
    expect(await res2.json()).toEqual({
      duplicate: true,
      processed: false,
    });
  });
});
