import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function deriveKey(explicitSecret?: string): Buffer {
  const rawSecret =
    explicitSecret ??
    process.env.SEO_ENCRYPTION_KEY ??
    process.env.AUTH_SECRET;

  if (!rawSecret || rawSecret.length < 16) {
    throw new Error("SEO_ENCRYPTION_KEY_MISSING");
  }

  return crypto.createHash("sha256").update(rawSecret, "utf8").digest();
}

export function encryptSeoSecret(
  plaintext: string,
  explicitSecret?: string
): string {
  const key = deriveKey(explicitSecret);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${iv.toString("base64")}.${tag.toString("base64")}.${encrypted.toString("base64")}`;
}

export function decryptSeoSecret(
  payload: string,
  explicitSecret?: string
): string {
  const parts = payload.split(".");
  if (parts.length !== 3) {
    throw new Error("INVALID_ENCRYPTED_PAYLOAD");
  }

  const [ivB64, tagB64, dataB64] = parts;
  const key = deriveKey(explicitSecret);
  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const encrypted = Buffer.from(dataB64, "base64");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
