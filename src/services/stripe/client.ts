import crypto from "node:crypto";

const STRIPE_API_BASE = "https://api.stripe.com/v1";

export interface StripeCheckoutParams {
  amountCents: number;
  currency: string;
  productName: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
  mode: "payment" | "subscription";
  metadata: Record<string, string>;
}

export interface StripeSessionResponse {
  id: string;
  url: string | null;
  payment_intent?: string | null;
  subscription?: string | null;
}

function getStripeSecret(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_NOT_CONFIGURED");
  }
  return key;
}

export async function createStripeCheckoutSession(
  params: StripeCheckoutParams
): Promise<StripeSessionResponse> {
  const secretKey = getStripeSecret();
  const form = new URLSearchParams();

  form.append("mode", params.mode);
  form.append("success_url", params.successUrl);
  form.append("cancel_url", params.cancelUrl);
  form.append("customer_email", params.customerEmail);
  form.append("line_items[0][price_data][currency]", params.currency.toLowerCase());
  form.append("line_items[0][price_data][unit_amount]", String(params.amountCents));
  form.append("line_items[0][price_data][product_data][name]", params.productName);
  form.append("line_items[0][quantity]", "1");

  if (params.mode === "subscription") {
    form.append("line_items[0][price_data][recurring][interval]", "month");
  }

  for (const [k, v] of Object.entries(params.metadata)) {
    form.append(`metadata[${k}]`, v);
  }

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`STRIPE_API_ERROR:${response.status}:${errText}`);
  }

  return (await response.json()) as StripeSessionResponse;
}

export async function cancelStripeSubscription(externalSubscriptionId: string) {
  const secretKey = getStripeSecret();

  const response = await fetch(
    `${STRIPE_API_BASE}/subscriptions/${encodeURIComponent(externalSubscriptionId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`STRIPE_CANCEL_ERROR:${response.status}`);
  }

  return response.json();
}

/**
 * Verifica a assinatura stripe-signature ("t=...,v1=...") usando HMAC-SHA256.
 */
export function verifyStripeWebhookSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  secret?: string;
  toleranceSeconds?: number;
  nowSeconds?: number;
}): boolean {
  const secret = params.secret ?? process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !params.signatureHeader) return false;

  const entries = params.signatureHeader.split(",").map((part) => {
    const idx = part.indexOf("=");
    return [part.slice(0, idx).trim(), part.slice(idx + 1).trim()] as const;
  });

  const timestampStr = entries.find(([k]) => k === "t")?.[1];
  const signatures = entries.filter(([k]) => k === "v1").map(([, v]) => v);

  if (!timestampStr || signatures.length === 0) return false;

  const timestamp = Number(timestampStr);
  if (!Number.isFinite(timestamp)) return false;

  const tolerance = params.toleranceSeconds ?? 300;
  const nowSec = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > tolerance) {
    return false;
  }

  const signedPayload = `${timestampStr}.${params.rawBody}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "hex");
    return (
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf)
    );
  });
}
