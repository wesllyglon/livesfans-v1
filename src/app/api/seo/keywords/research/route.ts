import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/permissions/rbac";
import { prisma } from "@/lib/database/prisma";
import { toPrismaLocale } from "@/modules/seo/constants";
import {
  mapKeywordToUrl,
  upsertKeywordGroup,
} from "@/modules/seo/keyword-intelligence";
import { recordSeoAdminAudit } from "@/modules/seo/audit-log";

const researchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("CREATE_KEYWORD"),
    keyword: z.string().trim().min(2).max(191),
    locale: z.enum(["pt-BR", "en", "es"]),
    market: z.string().trim().min(2).max(80),
    clusterGroup: z.string().trim().min(2).max(100),
    intent: z.string().trim().min(2).max(80),
    priority: z.enum(["Alta", "Média", "Baixa"]).default("Média"),
    targetPath: z.string().trim().max(255).optional(),
  }),
  z.object({
    action: z.literal("MAP_URL"),
    keywordId: z.string().trim().min(1),
    targetPath: z.string().trim().min(1).max(255),
    groupId: z.string().trim().nullable().optional(),
  }),
  z.object({
    action: z.literal("CREATE_GROUP"),
    name: z.string().trim().min(2).max(120),
    slug: z.string().trim().min(2).max(140),
    locale: z.enum(["pt-BR", "en", "es"]),
    description: z.string().trim().max(255).optional(),
    priority: z.enum(["Alta", "Média", "Baixa"]).default("Média"),
  }),
]);

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = researchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para pesquisa de palavras-chave." },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.action === "CREATE_KEYWORD") {
      const created = await prisma.seoKeyword.upsert({
        where: {
          keyword_locale: {
            keyword: payload.keyword,
            locale: toPrismaLocale(payload.locale),
          },
        },
        update: {
          clusterGroup: payload.clusterGroup,
          intent: payload.intent,
          priority: payload.priority,
          ...(payload.targetPath ? { targetPath: payload.targetPath } : {}),
        },
        create: {
          keyword: payload.keyword,
          locale: toPrismaLocale(payload.locale),
          market: payload.market,
          clusterGroup: payload.clusterGroup,
          intent: payload.intent,
          priority: payload.priority,
          targetPath: payload.targetPath ?? null,
        },
      });

      await recordSeoAdminAudit({
        userId: admin.userId,
        action: "SEO_KEYWORD_UPSERTED",
        targetType: "SeoKeyword",
        targetId: created.id,
      });

      return NextResponse.json(created, { status: 201 });
    }

    if (payload.action === "MAP_URL") {
      const updated = await mapKeywordToUrl({
        keywordId: payload.keywordId,
        targetPath: payload.targetPath,
        groupId: payload.groupId,
      });

      await recordSeoAdminAudit({
        userId: admin.userId,
        action: "SEO_KEYWORD_MAPPED",
        targetType: "SeoKeyword",
        targetId: updated.id,
      });

      return NextResponse.json(updated, { status: 200 });
    }

    const group = await upsertKeywordGroup(payload);
    await recordSeoAdminAudit({
      userId: admin.userId,
      action: "SEO_KEYWORD_GROUP_UPSERTED",
      targetType: "SeoKeywordGroup",
      targetId: group.id,
    });

    return NextResponse.json(group, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar pesquisa de palavras-chave." },
      { status: 500 }
    );
  }
}
