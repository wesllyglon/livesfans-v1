import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { runTechnicalSeoAudit } from "@/modules/seo/audit-service";
import { recordSeoAdminAudit } from "@/modules/seo/audit-log";

export async function POST() {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  try {
    const audit = await runTechnicalSeoAudit("MANUAL");
    await recordSeoAdminAudit({
      userId: admin.userId,
      action: "SEO_TECHNICAL_AUDIT_RUN",
      targetType: "SeoAudit",
      targetId: audit.id,
      details: { score: audit.score },
    });

    return NextResponse.json(audit, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao executar auditoria técnica SEO." },
      { status: 500 }
    );
  }
}
