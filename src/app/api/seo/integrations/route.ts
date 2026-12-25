import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions/rbac";
import { listSeoIntegrationsSafe } from "@/modules/seo/integrations-service";

export async function GET() {
  const { error } = await requireAdmin("appearance:manage");
  if (error) return error;

  const items = await listSeoIntegrationsSafe();
  return NextResponse.json({ items }, { status: 200 });
}
