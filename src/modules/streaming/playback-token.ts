import crypto from "node:crypto";

export interface PlaybackTokenPayload {
  userId: string;
  liveId: string;
  accessType: "PREVIEW" | "SUBSCRIPTION";
  exp: number; // Unix timestamp em segundos
}

function getSecret(): string {
  return (
    process.env.STREAM_TOKEN_SECRET ||
    process.env.AUTH_SECRET ||
    "livesfans-dev-stream-secret-change-in-prod"
  );
}

export function createPlaybackToken(payload: PlaybackTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyPlaybackToken(
  token: string,
  nowMs: number = Date.now()
): PlaybackTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigA = Buffer.from(providedSig);
  const sigB = Buffer.from(expectedSig);
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as PlaybackTokenPayload;

    if (
      !parsed.userId ||
      !parsed.liveId ||
      (parsed.accessType !== "PREVIEW" && parsed.accessType !== "SUBSCRIPTION") ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp * 1000 <= nowMs) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
