import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_SETTINGS,
  sanitizeThemeSettings,
  themeSettingsSchema,
} from "@/modules/appearance/schemas";

describe("Visual Builder schema safety", () => {
  it("rejects invalid CSS hex colors", () => {
    const parsed = themeSettingsSchema.safeParse({
      primaryColor: "red; background: url(javascript:alert(1))",
    });
    expect(parsed.success).toBe(false);
  });

  it("falls back safely to official LivesFans defaults on corrupted input", () => {
    const safe = sanitizeThemeSettings({ primaryColor: "invalid" });
    expect(safe.primaryColor).toBe(DEFAULT_THEME_SETTINGS.primaryColor);
    expect(safe.fontFamily).toBe("Poppins");
  });
});
