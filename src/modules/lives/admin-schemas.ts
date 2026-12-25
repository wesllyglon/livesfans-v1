import { LiveStatus, PlayerType } from "@prisma/client";
import { z } from "zod";
import { validateSafeExternalUrl } from "@/lib/security/url-validator";

const safeHttpsUrlSchema = z
  .string()
  .trim()
  .url("URL inválida.")
  .max(1000)
  .superRefine((value, ctx) => {
    const check = validateSafeExternalUrl(value);
    if (!check.valid) {
      ctx.addIssue({
        code: "custom",
        message: check.reason ?? "URL externa não autorizada.",
      });
    }
  });

export const adminLiveCreateSchema = z.object({
  title: z.string().trim().min(3, "Título muito curto.").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífen.")
    .max(191)
    .optional(),
  description: z.string().trim().min(10, "Descrição muito curta.").max(5000),
  coverImageUrl: safeHttpsUrlSchema,
  categoryId: z.string().trim().min(1, "Selecione uma categoria."),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  priceCents: z.coerce.number().int().min(100, "Preço mínimo de 100 centavos."),
  currency: z.string().trim().toUpperCase().min(3).max(10).default("BRL"),
  internationalPriceCents: z.coerce.number().int().min(100).nullable().optional(),
  internationalCurrency: z.string().trim().toUpperCase().min(3).max(10).default("USD"),
  accessDurationHours: z.coerce.number().int().min(1).max(8760).default(24),
  isRecurring: z.boolean().default(false),
  streamUrl: safeHttpsUrlSchema,
  playerType: z.nativeEnum(PlayerType).default(PlayerType.HLS),
  embedType: z.string().trim().max(60).nullable().optional(),
  status: z.nativeEnum(LiveStatus).default(LiveStatus.DRAFT),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(true),
  previewEnabled: z.boolean().default(true),
  previewDurationSeconds: z.coerce.number().int().min(10).max(60).default(60),
  scheduledAt: z.coerce.date().nullable().optional(),
});

export const adminLiveUpdateSchema = adminLiveCreateSchema.partial();

export const adminCategoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/)
    .max(100)
    .optional(),
  description: z.string().trim().max(255).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export type AdminLiveCreateInput = z.infer<typeof adminLiveCreateSchema>;
export type AdminLiveUpdateInput = z.infer<typeof adminLiveUpdateSchema>;
