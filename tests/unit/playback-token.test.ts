import { describe, expect, it } from "vitest";
import {
  createPlaybackToken,
  verifyPlaybackToken,
} from "@/modules/streaming/playback-token";

describe("Playback HMAC token security", () => {
  it("creates and verifies a valid non-expired token", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = createPlaybackToken({
      userId: "user_1",
      liveId: "live_1",
      accessType: "PREVIEW",
      exp: nowSec + 60,
    });

    const verified = verifyPlaybackToken(token, nowSec * 1000);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe("user_1");
    expect(verified?.accessType).toBe("PREVIEW");
  });

  it("rejects tampered tokens", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = createPlaybackToken({
      userId: "user_1",
      liveId: "live_1",
      accessType: "PREVIEW",
      exp: nowSec + 60,
    });

    const tampered = `${token}x`;
    expect(verifyPlaybackToken(tampered, nowSec * 1000)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = createPlaybackToken({
      userId: "user_1",
      liveId: "live_1",
      accessType: "PREVIEW",
      exp: nowSec - 1,
    });

    expect(verifyPlaybackToken(token, nowSec * 1000)).toBeNull();
  });
});
