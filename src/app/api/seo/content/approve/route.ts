import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/permissions/rbac";
import {
  approveAndPublishSeoContent,
  revertSeoContentToVersion,
} from "@/modules/seo/content-service";
import { recordSeoAdminAudit } from "@/modules/seo/audit-log";

const approveSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("APPROVE"),
    contentId: z.string().trim().min(1),
    reviewNote: z.string().trim().max(500).optional(),
  }),
  z.object({
    action: z.literal("REJECT"),
    contentId: z.string().trim().min(1),
    reviewNote: z.string().trim().max(500).optional(),
  }),
  z.object({
    action: z.literal("REVERT"),
    contentId: z.string().trim().min(1),
    versionNumber: z.number().int().positive(),
  }),
]);

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = approveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ação de aprovação editorial inválida." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "REVERT") {
      const reverted = await revertSeoContentToVersion({
        contentId: parsed.data.contentId,
        versionNumber: parsed.data.versionNumber,
        adminUserId: admin.userId,
      });

      await recordSeoAdminAudit({
        userId: admin.userId,
        action: "SEO_CONTENT_REVERTED",
        targetType: "SeoContent",
        targetId: reverted.id,
        details: { versionNumber: parsed.data.versionNumber },
      });

      return NextResponse.json(reverted, { status: 200 });
    }

    const approve = parsed.data.action === "APPROVE";
    const updated = await approveAndPublishSeoContent({
      contentId: parsed.data.contentId,
      adminUserId: admin.userId,
      approve,
      reviewNote: parsed.data.reviewNote,
    });

    await recordSeoAdminAudit({
      userId: admin.userId,
      action: approve ? "SEO_CONTENT_PUBLISHED" : "SEO_CONTENT_REJECTED",
      targetType: "SeoContent",
      targetId: updated.id,
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.message === "CONTENT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Conteúdo editorial não encontrado." },
        { status: 404 }
      );
    }
    if (
      err instanceof Error &&
      err.message === "CONTENT_QUALITY_BELOW_THRESHOLD"
    ) {
      return NextResponse.json(
        {
          error:
            "Conteúdo abaixo da pontuação mínima de qualidade SEO para publicação.",
        },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao processar aprovação editorial." },
      { status: 500 }
    );
  }
}
