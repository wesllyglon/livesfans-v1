import { NextRequest, NextResponse } from "next/server";
import {
  fetchAggressiveExternalLives,
  fetchExternalLiveStreams,
} from "@/modules/external-lives/service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode") ?? "aggressive";
  const category = request.nextUrl.searchParams.get("category") ?? undefined;
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? "48");
  const offsetParam = Number(request.nextUrl.searchParams.get("offset") ?? "0");

  const limit = Number.isFinite(limitParam) ? limitParam : 48;
  const offset = Number.isFinite(offsetParam) ? offsetParam : 0;

  const data =
    mode === "aggressive"
      ? await fetchAggressiveExternalLives(limit, category, offset)
      : await fetchExternalLiveStreams(limit, offset);

  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
