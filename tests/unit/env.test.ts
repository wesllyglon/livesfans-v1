import { describe, expect, it } from "vitest";
import { getEnv } from "@/lib/validation/env";

describe("Environment validation (Phase 1)", () => {
  it("returns valid defaults when optional vars are omitted", () => {
    const env = getEnv();
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("LivesFans");
    expect(env.PREVIEW_DURATION_SECONDS).toBe(60);
    expect(env.CHAT_PROVIDER).toBe("ably");
  });
});
