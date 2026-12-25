import { NextRequest, NextResponse } from "next/server";
import { SeoIntegrationProvider } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/permissions/rbac";
import { connectSeoIntegration } from "@/modules/seo/integrations-service";
import { recordSeoAdminAudit } from "@/modules/seo/audit-log";

const connectSchema = z.object({
  provider: z.nativeEnum(SeoIntegrationProvider),
  credentials: z.record(z.string(), z.string().min(1)),
  config: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  const { error, admin } = await requireAdmin("appearance:manage");
  if (error || !admin) return error;

  try {
    const body = await request.json();
    const parsed = connectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos para conectar integração SEO." },
        { status: 400 }
      );
    }

    const updated = await connectSeoIntegration({
      provider: parsed.data.provider,
      credentials: parsed.data.credentials,
      config: parsed.data.config,
      adminUserId: admin.userId,
    });

    await recordSeoAdminAudit({
      userId: admin.userId,
      action: "SEO_INTEGRATION_CONNECTED",
      targetType: "SeoIntegration",
      targetId: updated.id,
      details: { provider: updated.provider },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao salvar credenciais da integração." },
      { status: 500 }
    );
  }
}
