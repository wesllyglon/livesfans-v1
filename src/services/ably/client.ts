import crypto from "node:crypto";

export function getLiveChatChannelName(liveId: string): string {
  return `livesfans:live:${liveId}`;
}

/**
 * Publica mensagem no canal da live via Ably REST API (compatível com Hostinger Cloud Startup).
 */
export async function publishToAblyChannel(
  channelName: string,
  eventName: string,
  data: unknown
): Promise<{ published: boolean }> {
  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey) {
    return { published: false };
  }

  const auth = Buffer.from(apiKey, "utf8").toString("base64");
  const response = await fetch(
    `https://rest.ably.io/channels/${encodeURIComponent(channelName)}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: eventName,
        data,
      }),
    }
  );

  return { published: response.ok };
}

/**
 * Gera um Ably TokenRequest assinado para o cliente se conectar apenas ao canal autorizado.
 */
export function createAblyTokenRequest(params: {
  clientId: string;
  channelName: string;
  ttlMs?: number;
}) {
  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey || !apiKey.includes(":")) {
    return null;
  }

  const [keyName, keySecret] = apiKey.split(":");
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(8).toString("hex");
  const ttl = params.ttlMs ?? 3600 * 1000;
  const capability = JSON.stringify({
    [params.channelName]: ["subscribe", "presence"],
  });

  const signText = [
    keyName,
    String(ttl),
    capability,
    params.clientId,
    String(timestamp),
    nonce,
    "",
  ].join("\n");

  const mac = crypto
    .createHmac("sha256", keySecret)
    .update(signText)
    .digest("base64");

  return {
    keyName,
    ttl,
    capability,
    clientId: params.clientId,
    timestamp,
    nonce,
    mac,
  };
}
