import { NextRequest, NextResponse } from "next/server";
import { SeoEntityType } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/permissions/rbac";
import { enqueueAndRunAiContentJob } from "@/modules/seo/content-service";
import { recordSeoAdminAudit } from "@/modules/seo/audit-log";

const generateSchema = z.object({
  jobType: z.enum([
    "SEO_METADATA",
    "ARTICLE_DRAFT",
    "TRANSLATE",
    "INTERNAL_LINKS",
    "CONTENT_REVIEW",
  ]),
  entityType: z.nativeEnum(SeoEntityType).default(SeoEntityType.ARTICLE),
  entityKey: z.string().trim().min(1).max(191),
  locale: z.enum(["pt-BR", "en", "es"]).default("pt-BR"),
  promptContext: z.record(z.string(), z.unknown()).default({}),
});

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parâmetros inválidos para geração de conteúdo IA." },
        { status: 400 }
      );
    }

    const result = await enqueueAndRunAiContentJob({
      ...parsed.data,
      adminUserId: admin.userId,
    });

    await recordSeoAdminAudit({
      userId: admin.userId,
      action: "SEO_AI_CONTENT_GENERATED",
      targetType: "SeoAiJob",
      targetId: result.job.id,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === "AI_PROVIDER_NOT_CONFIGURED"
    ) {
      return NextResponse.json(
        {
          error:
            "Provedor de IA não configurado em Integrações SEO. Configure sua chave API antes de gerar.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao executar geração de conteúdo IA." },
      { status: 500 }
    );
  }
}
