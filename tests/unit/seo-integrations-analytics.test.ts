import { describe, expect, it } from "vitest";
import {
  SEO_FUNNEL_EVENTS,
  sanitizeAnalyticsParams,
} from "@/modules/seo/analytics-service";
import { fetchSearchConsoleMetrics } from "@/modules/seo/integrations-service";

describe("Google Integrations & Organic Analytics (Phase 8)", () => {
  it("strips PII and financial fields from analytics event payloads", () => {
    const clean = sanitizeAnalyticsParams({
      liveSlug: "neon-lounge",
      locale: "pt-BR",
      amountCents: 2990,
      email: "user@example.com",
      cpf: "123.456.789-00",
      card: "4242",
      token: "jwt-secret",
      userId: "usr_123",
    });

    expect(clean).toEqual({
      liveSlug: "neon-lounge",
      locale: "pt-BR",
      amountCents: 2990,
    });
  });

  it("defines all 8 required SEO conversion funnel events", () => {
    expect(SEO_FUNNEL_EVENTS).toEqual([
      "page_view",
      "sign_up",
      "creator_view",
      "live_view",
      "preview_start",
      "checkout_start",
      "purchase",
      "subscription_start",
    ]);
  });

  it("returns connected: false without fabricating Search Console rows when disconnected", async () => {
    const gsc = await fetchSearchConsoleMetrics({
      startDate: "2026-12-01",
      endDate: "2026-12-25",
    });

    expect(gsc.connected).toBe(false);
    expect(gsc.rows).toEqual([]);
  });
});
