import { z } from "zod";
import { validateSafeExternalUrl } from "@/lib/security/url-validator";

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Cor deve estar no formato hexadecimal #RRGGBB.");

const optionalSafeUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (!val) return;
    const check = validateSafeExternalUrl(val);
    if (!check.valid) {
      ctx.addIssue({
        code: "custom",
        message: check.reason ?? "URL de imagem inválida.",
      });
    }
  });

export const themeSettingsSchema = z.object({
  primaryColor: hexColorSchema.default("#8B5CF6"),
  primaryDarkColor: hexColorSchema.default("#6D28D9"),
  secondaryColor: hexColorSchema.default("#A78BFA"),
  lightSurfaceColor: hexColorSchema.default("#EDE9FE"),
  backgroundColor: hexColorSchema.default("#FFFFFF"),
  secondaryBackgroundColor: hexColorSchema.default("#F8F7FC"),
  textColor: hexColorSchema.default("#171421"),
  fontFamily: z.enum(["Inter", "Poppins"]).default("Poppins"),
  cardBorderRadius: z.enum(["0.75rem", "1rem", "1.25rem"]).default("1rem"),
  buttonBorderRadius: z.enum(["0.5rem", "0.75rem", "9999px"]).default("0.75rem"),
  logoUrl: optionalSafeUrl,
  faviconUrl: optionalSafeUrl,
  heroTitle: z.string().trim().min(5).max(160).default("Transmissões ao vivo selecionadas com experiência premium."),
  heroSubtitle: z.string().trim().min(10).max(400).default("Experimente 60 segundos gratuitos em cada transmissão e assine apenas as lives que desejar."),
  footerNotice: z.string().trim().min(5).max(300).default("Acesso proibido para menores de 18 anos."),
  sectionsOrder: z
    .array(z.enum(["featured", "popular", "recent", "categories"]))
    .min(1)
    .default(["featured", "popular", "recent", "categories"]),
});

export type ThemeSettings = z.infer<typeof themeSettingsSchema>;

export const DEFAULT_THEME_SETTINGS: ThemeSettings = themeSettingsSchema.parse({});

export function sanitizeThemeSettings(raw: unknown): ThemeSettings {
  const parsed = themeSettingsSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_THEME_SETTINGS;
}
