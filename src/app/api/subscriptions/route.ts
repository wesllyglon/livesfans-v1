import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/permissions/rbac";
import { getUserLibrary } from "@/modules/subscriptions/service";

export async function GET() {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const library = await getUserLibrary(user.id);
  return NextResponse.json(library, {
    status: 200,
    headers: { "Cache-Control": "private, no-store" },
  });
}
