import { PRIVATE_NOINDEX_PREFIXES } from "./constants";
import type {
  SeoMetadataInput,
  SeoValidationIssue,
  SeoValidationResult,
} from "./types";

export function isPrivateNoindexPath(pathname: string): boolean {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return PRIVATE_NOINDEX_PREFIXES.some(
    (prefix) =>
      normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function validateSeoMetadata(
  input: Pick<
    SeoMetadataInput,
    | "seoTitle"
    | "metaDescription"
    | "canonicalUrl"
    | "ogImageUrl"
    | "imageAltDefault"
  >,
  options: { existingTitles?: string[] } = {}
): SeoValidationResult {
  const issues: SeoValidationIssue[] = [];
  let score = 100;

  const title = input.seoTitle.trim();
  const description = input.metaDescription.trim();

  if (title.length === 0) {
    issues.push({
      field: "seoTitle",
      severity: "ERROR",
      message: "O título SEO não pode estar vazio.",
    });
    score -= 40;
  } else if (title.length < 15) {
    issues.push({
      field: "seoTitle",
      severity: "WARNING",
      message: "Título SEO muito curto (recomendado entre 30 e 60 caracteres).",
    });
    score -= 10;
  } else if (title.length > 65) {
    issues.push({
      field: "seoTitle",
      severity: "WARNING",
      message:
        "Título SEO acima de 65 caracteres pode ser truncado nos resultados de busca.",
    });
    score -= 10;
  }

  if (description.length === 0) {
    issues.push({
      field: "metaDescription",
      severity: "ERROR",
      message: "A meta description não pode estar vazia.",
    });
    score -= 40;
  } else if (description.length < 50) {
    issues.push({
      field: "metaDescription",
      severity: "WARNING",
      message:
        "Meta description muito curta (recomendado entre 110 e 160 caracteres).",
    });
    score -= 10;
  } else if (description.length > 165) {
    issues.push({
      field: "metaDescription",
      severity: "WARNING",
      message:
        "Meta description acima de 165 caracteres pode ser truncada nos buscadores.",
    });
    score -= 10;
  }

  if (title && description && title.toLowerCase() === description.toLowerCase()) {
    issues.push({
      field: "metaDescription",
      severity: "ERROR",
      message: "Título SEO e meta description não devem ser idênticos.",
    });
    score -= 20;
  }

  if (
    options.existingTitles?.some(
      (existing) => existing.trim().toLowerCase() === title.toLowerCase()
    )
  ) {
    issues.push({
      field: "seoTitle",
      severity: "ERROR",
      message: "Título SEO duplicado detectado em outra entidade no mesmo idioma.",
    });
    score -= 25;
  }

  if (input.canonicalUrl) {
    try {
      const parsed = new URL(input.canonicalUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Invalid protocol");
      }
    } catch {
      issues.push({
        field: "canonicalUrl",
        severity: "ERROR",
        message: "URL canonical inválida.",
      });
      score -= 20;
    }
  }

  if (input.ogImageUrl && !input.imageAltDefault?.trim()) {
    issues.push({
      field: "imageAltDefault",
      severity: "WARNING",
      message: "Defina um texto ALT padrão para a imagem de compartilhamento.",
    });
    score -= 5;
  }

  return {
    valid: !issues.some((issue) => issue.severity === "ERROR"),
    score: Math.max(0, score),
    issues,
  };
}
