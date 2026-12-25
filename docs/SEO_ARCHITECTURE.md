# SEO_ARCHITECTURE.md — Arquitetura do SEO Intelligence Engine

- **Núcleo (`src/modules/seo/`):** Serviços desacoplados para metadados (`metadata-builder.ts`, `validator.ts`, `service.ts`), i18n (`i18n.ts`, `dictionaries.ts`, `localized-content.ts`, `markets-service.ts`), sitemaps (`sitemap-service.ts`), JSON-LD (`structured-data.ts`), criadores (`creator-seo-service.ts`), keywords (`keyword-service.ts`, `keyword-intelligence.ts`), IA (`ai-provider.ts`, `content-service.ts`), integrações (`integrations-service.ts`, `analytics-service.ts`), auditoria/automação (`audit-service.ts`, `backlink-service.ts`, `automation-service.ts`) e segurança (`crypto.ts`, `audit-log.ts`).
- **Rotas Públicas Internacionais:** `src/app/[locale]/{page.tsx,[section]/page.tsx,[section]/[slug]/page.tsx}` e `src/app/{robots.ts,sitemap.xml/route.ts,sitemaps/*/route.ts}`.
- **Control Center:** `src/app/admin/seo/page.tsx` + `src/components/admin/SeoIntelligenceCenter.tsx` + APIs `src/app/api/seo/*`.
