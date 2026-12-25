import crypto from "node:crypto";

const MP_API_BASE = "https://api.mercadopago.com";

export interface CreatePixPaymentParams {
  amountBrl: number;
  description: string;
  payerEmail: string;
  externalReference: string;
  idempotencyKey: string;
  notificationUrl?: string;
}

export interface MpPaymentResponse {
  id: number;
  status: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string;
      qr_code_base64?: string;
      ticket_url?: string;
    };
  };
}

function getAccessToken(): string {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error("MERCADOPAGO_NOT_CONFIGURED");
  }
  return token;
}

export async function createMercadoPagoPixPayment(
  params: CreatePixPaymentParams
): Promise<MpPaymentResponse> {
  const token = getAccessToken();

  const response = await fetch(`${MP_API_BASE}/v1/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": params.idempotencyKey,
    },
    body: JSON.stringify({
      transaction_amount: params.amountBrl,
      description: params.description,
      payment_method_id: "pix",
      external_reference: params.externalReference,
      ...(params.notificationUrl
        ? { notification_url: params.notificationUrl }
        : {}),
      payer: {
        email: params.payerEmail,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`MERCADOPAGO_API_ERROR:${response.status}:${errText}`);
  }

  return (await response.json()) as MpPaymentResponse;
}

export async function fetchMercadoPagoPayment(
  externalPaymentId: string
): Promise<MpPaymentResponse> {
  const token = getAccessToken();

  const response = await fetch(
    `${MP_API_BASE}/v1/payments/${encodeURIComponent(externalPaymentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`MERCADOPAGO_FETCH_ERROR:${response.status}`);
  }

  return (await response.json()) as MpPaymentResponse;
}

export async function refundMercadoPagoPayment(externalPaymentId: string) {
  const token = getAccessToken();

  const response = await fetch(
    `${MP_API_BASE}/v1/payments/${encodeURIComponent(externalPaymentId)}/refunds`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`MERCADOPAGO_REFUND_ERROR:${response.status}`);
  }

  return response.json();
}

/**
 * Valida o cabeçalho x-signature do webhook do Mercado Pago (HMAC-SHA256).
 * Formato esperado: "ts=...,v1=..."
 */
export function verifyMercadoPagoWebhookSignature(params: {
  signatureHeader: string | null;
  requestIdHeader: string | null;
  dataId: string;
  secret?: string;
}): boolean {
  const secret = params.secret ?? process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret || !params.signatureHeader || !params.requestIdHeader) {
    return false;
  }

  const parts = Object.fromEntries(
    params.signatureHeader.split(",").map((part) => {
      const [k, v] = part.trim().split("=");
      return [k, v];
    })
  );

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const manifest = `id:${params.dataId};request-id:${params.requestIdHeader};ts:${ts};`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  const sigA = Buffer.from(v1, "hex");
  const sigB = Buffer.from(expected, "hex");
  if (sigA.length === 0 || sigA.length !== sigB.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigA, sigB);
}
