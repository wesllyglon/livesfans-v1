import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { catalogQuerySchema } from "@/modules/lives/catalog-schemas";
import { queryCatalogLives } from "@/modules/lives/catalog-service";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = catalogQuerySchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Parâmetros de consulta inválidos.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const user = await getCurrentUserSession().catch(() => null);
    const result = await queryCatalogLives(parsed.data, user?.id);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": user
          ? "private, no-store"
          : "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao carregar catálogo de transmissões." },
      { status: 500 }
    );
  }
}
