import { describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

vi.mock("@/lib/permissions/rbac", () => ({
  requireAdmin: vi.fn().mockResolvedValue({
    error: NextResponse.json(
      { error: "Autenticação obrigatória." },
      { status: 401 }
    ),
    admin: null,
  }),
}));

import { GET as getDashboard } from "@/app/api/seo/dashboard/route";
import { GET as getKeywords } from "@/app/api/seo/keywords/route";
import { POST as generateContent } from "@/app/api/seo/content/generate/route";
import { POST as runAudit } from "@/app/api/seo/audits/run/route";
import { POST as connectIntegration } from "@/app/api/seo/integrations/connect/route";
import { POST as runAutomation } from "@/app/api/seo/automation/route";

describe("SEO Admin APIs Security (Phase 10)", () => {
  it("rejects unauthenticated access across all administrative SEO endpoints", async () => {
    const responses = await Promise.all([
      getDashboard(),
      getKeywords(new NextRequest("http://localhost:3000/api/seo/keywords")),
      generateContent(
        new NextRequest("http://localhost:3000/api/seo/content/generate", {
          method: "POST",
          body: JSON.stringify({}),
        })
      ),
      runAudit(),
      connectIntegration(
        new NextRequest("http://localhost:3000/api/seo/integrations/connect", {
          method: "POST",
          body: JSON.stringify({}),
        })
      ),
      runAutomation(
        new NextRequest("http://localhost:3000/api/seo/automation", {
          method: "POST",
          body: JSON.stringify({ scheduleType: "DAILY" }),
        })
      ),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
    }
  });
});
