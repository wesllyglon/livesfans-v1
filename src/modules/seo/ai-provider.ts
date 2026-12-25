import { SeoIntegrationProvider } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { decryptSeoSecret } from "./crypto";
import type { SupportedLocale } from "./types";

export type AiProviderName = "openai" | "gemini" | "anthropic";

export interface AiProviderConfig {
  provider: AiProviderName;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
}

export interface AiGenerationRequest {
  task:
    | "SEO_METADATA"
    | "ARTICLE_DRAFT"
    | "TRANSLATE"
    | "INTERNAL_LINKS"
    | "CONTENT_REVIEW";
  locale: SupportedLocale;
  promptContext: Record<string, unknown>;
}

export interface AiGenerationResponse {
  text: string;
  provider: AiProviderName;
  model: string;
  promptTokens: number;
  completionTokens: number;
  costMicros: number;
}

export async function getConfiguredAiProvider(): Promise<AiProviderConfig | null> {
  const integration = await prisma.seoIntegration
    .findUnique({
      where: { provider: SeoIntegrationProvider.AI_PROVIDER },
    })
    .catch(() => null);

  if (!integration || !integration.isConnected || !integration.encryptedCredentials) {
    return null;
  }

  const creds = JSON.parse(decryptSeoSecret(integration.encryptedCredentials)) as {
    apiKey?: string;
  };
  if (!creds.apiKey) return null;

  const cfg = (integration.configJson ?? {}) as {
    provider?: AiProviderName;
    model?: string;
    temperature?: number;
    maxTokens?: number;
  };

  return {
    provider: cfg.provider ?? "gemini",
    model: cfg.model ?? "gemini-2.5-flash",
    apiKey: creds.apiKey,
    temperature: typeof cfg.temperature === "number" ? cfg.temperature : 0.4,
    maxTokens: typeof cfg.maxTokens === "number" ? cfg.maxTokens : 1800,
  };
}

export function buildStrictSeoSystemPrompt(locale: SupportedLocale): string {
  return [
    `Você é um especialista em SEO editorial da plataforma LivesFans.com (idioma alvo: ${locale}).`,
    "Regras obrigatórias:",
    "1. Use apenas as informações públicas fornecidas no contexto.",
    "2. Nunca invente nomes de criadores, preços, horários, disponibilidade ou métricas.",
    "3. Produza texto original, útil, claro e compatível com diretrizes de conteúdo adulto (+18) sem spam.",
    "4. Responda em JSON válido quando solicitado.",
  ].join("\n");
}

export async function executeAiCompletion(
  config: AiProviderConfig,
  req: AiGenerationRequest
): Promise<AiGenerationResponse> {
  const systemPrompt = buildStrictSeoSystemPrompt(req.locale);
  const userPrompt = `Tarefa: ${req.task}\nContexto público:\n${JSON.stringify(
    req.promptContext,
    null,
    2
  )}`;

  if (config.provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: config.temperature,
        max_tokens: config.maxTokens,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`AI_PROVIDER_HTTP_ERROR:${res.status}`);
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const promptTokens = data.usage?.prompt_tokens ?? 0;
    const completionTokens = data.usage?.completion_tokens ?? 0;
    return {
      text: data.choices?.[0]?.message?.content ?? "",
      provider: config.provider,
      model: config.model,
      promptTokens,
      completionTokens,
      costMicros: Math.round((promptTokens + completionTokens) * 2),
    };
  }

  if (config.provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: config.maxTokens,
        temperature: config.temperature,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!res.ok) {
      throw new Error(`AI_PROVIDER_HTTP_ERROR:${res.status}`);
    }
    const data = (await res.json()) as {
      content?: Array<{ text?: string }>;
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const promptTokens = data.usage?.input_tokens ?? 0;
    const completionTokens = data.usage?.output_tokens ?? 0;
    return {
      text: data.content?.[0]?.text ?? "",
      provider: config.provider,
      model: config.model,
      promptTokens,
      completionTokens,
      costMicros: Math.round((promptTokens + completionTokens) * 3),
    };
  }

  // Gemini API (generativelanguage.googleapis.com)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`AI_PROVIDER_HTTP_ERROR:${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };
  const promptTokens = data.usageMetadata?.promptTokenCount ?? 0;
  const completionTokens = data.usageMetadata?.candidatesTokenCount ?? 0;
  return {
    text: data.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
    provider: config.provider,
    model: config.model,
    promptTokens,
    completionTokens,
    costMicros: Math.round((promptTokens + completionTokens) * 1),
  };
}
