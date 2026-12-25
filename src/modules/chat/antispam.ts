import { z } from "zod";

export const chatMessageSchema = z.object({
  liveId: z.string().trim().min(1),
  content: z
    .string()
    .trim()
    .min(1, "Mensagem não pode estar vazia.")
    .max(500, "Mensagem deve ter no máximo 500 caracteres."),
});

const URL_PATTERN = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|br|xyz|tv))/i;
const REPEATED_CHAR_PATTERN = /(.)\1{9,}/;

export function sanitizeAndValidateChatContent(rawContent: string): {
  valid: boolean;
  sanitized: string;
  reason?: string;
} {
  const trimmed = rawContent.replace(/[\u0000-\u001F\u007F]/g, "").trim();

  if (!trimmed) {
    return { valid: false, sanitized: "", reason: "Mensagem vazia." };
  }

  if (URL_PATTERN.test(trimmed)) {
    return {
      valid: false,
      sanitized: "",
      reason: "Links não são permitidos no chat (antispam).",
    };
  }

  if (REPEATED_CHAR_PATTERN.test(trimmed)) {
    return {
      valid: false,
      sanitized: "",
      reason: "Mensagem bloqueada pelo filtro antispam.",
    };
  }

  return { valid: true, sanitized: trimmed };
}
