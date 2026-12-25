import { z } from "zod";

export const catalogSortValues = [
  "recent",
  "popular",
  "price_asc",
  "price_desc",
] as const;

export type CatalogSort = (typeof catalogSortValues)[number];

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  sort: z.enum(catalogSortValues).default("recent"),
  cursor: z.string().trim().min(1).optional(),
  limit: z.coerce.number().int().min(4).max(48).default(24),
});

export type CatalogQueryInput = z.infer<typeof catalogQuerySchema>;
