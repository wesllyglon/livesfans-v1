import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/permissions/rbac", () => ({
  requireAdultUser: vi.fn().mockResolvedValue({
    error: null,
    user: { id: "user_1", name: "Teste", isAdultVerified: true },
  }),
}));

vi.mock("@/modules/chat/service", () => ({
  authorizeChatRoomAccess: vi
    .fn()
    .mockResolvedValueOnce({ allowed: false, reason: "ACCESS_DENIED", room: null })
    .mockResolvedValueOnce({
      allowed: true,
      reason: null,
      room: { id: "room_1", isEnabled: true, slowModeSeconds: 0 },
    }),
}));

import { POST } from "@/app/api/chat/token/route";

describe("POST /api/chat/token channel isolation", () => {
  it("denies access to unauthorized live chat and scopes channel for authorized user", async () => {
    const reqDenied = new NextRequest("http://localhost:3000/api/chat/token", {
      method: "POST",
      body: JSON.stringify({ liveId: "live_other" }),
    });
    const resDenied = await POST(reqDenied);
    expect(resDenied.status).toBe(403);

    const reqAllowed = new NextRequest("http://localhost:3000/api/chat/token", {
      method: "POST",
      body: JSON.stringify({ liveId: "live_paid" }),
    });
    const resAllowed = await POST(reqAllowed);
    expect(resAllowed.status).toBe(200);
    const data = await resAllowed.json();
    expect(data.channelName).toBe("livesfans:live:live_paid");
  });
});
