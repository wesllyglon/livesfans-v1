import { NextResponse } from "next/server";
import { getEnv } from "@/lib/validation/env";

export async function GET() {
  const env = getEnv();

  return NextResponse.json(
    {
      status: "ok",
      service: env.NEXT_PUBLIC_APP_NAME,
      environment: env.NODE_ENV,
      runtime: "nextjs-standalone",
      hostingTarget: "hostinger-cloud-startup",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
