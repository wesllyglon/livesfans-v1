import { AdType, MediaType } from "@prisma/client";
import { z } from "zod";
import { validateSafeExternalUrl } from "@/lib/security/url-validator";

const safeHttpsUrl = z
  .string()
  .trim()
  .url("URL inválida.")
  .max(500)
  .superRefine((val, ctx) => {
    const check = validateSafeExternalUrl(val);
    if (!check.valid) {
      ctx.addIssue({
        code: "custom",
        message: check.reason ?? "URL externa não autorizada.",
      });
    }
  });

export const createAdvertisementSchema = z.object({
  title: z.string().trim().min(2).max(160),
  type: z.nativeEnum(AdType),
  mediaUrl: safeHttpsUrl,
  mediaType: z.nativeEnum(MediaType).default(MediaType.IMAGE),
  targetUrl: safeHttpsUrl,
  position: z.string().trim().min(2).max(80),
  startsAt: z.coerce.date().nullable().optional(),
  endsAt: z.coerce.date().nullable().optional(),
  devices: z.array(z.enum(["desktop", "tablet", "mobile"])).default(["desktop", "tablet", "mobile"]),
  isActive: z.boolean().default(true),
});

export const updateAdvertisementSchema = createAdvertisementSchema.partial();

export const trackAdEventSchema = z.object({
  advertisementId: z.string().trim().min(1),
  event: z.enum(["impression", "click"]),
});

export type CreateAdvertisementInput = z.infer<typeof createAdvertisementSchema>;
export type UpdateAdvertisementInput = z.infer<typeof updateAdvertisementSchema>;
