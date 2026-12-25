# SEO_TESTING.md — Cobertura de Testes Automatizados

Suíte Vitest em `tests/`:
- `tests/unit/seo-core.test.ts`: canonical, Open Graph, Twitter Cards, `noindex` em rotas privadas, `rating=adult`, `BreadcrumbList` e `robots.txt`.
- `tests/unit/seo-keywords.test.ts`: parse integral dos CSVs (`2.126` + `10.000` keywords) sem inventar métricas.
- `tests/unit/seo-international.test.ts`: slugs localizados, `hreflang` recíproco + `x-default` e sitemaps XML por idioma.
- `tests/unit/seo-database-and-crypto.test.ts`: criptografia AES-256-GCM e enums Prisma `seo_*`.
- `tests/unit/seo-technical.test.ts`: `/sitemap.xml`, sub-sitemaps, JSON-LD e validação de redirects.
- `tests/unit/seo-creator.test.ts`: quality gate anti-perfil vazio de criadores.
- `tests/unit/seo-keyword-intelligence.test.ts`: scoring transparente e detecção de canibalização.
- `tests/unit/seo-content-ai.test.ts`: prompt restrito sem alucinação e validação de qualidade editorial.
- `tests/unit/seo-markets.test.ts`: mercados `pt-BR`, `en-US`, `es-ES`, `es-MX`, `en`.
- `tests/unit/seo-integrations-analytics.test.ts`: remoção de PII e fallback de Search Console.
- `tests/unit/seo-audit-automation.test.ts`: pontuação de auditoria e extração de domínio de backlinks.
- `tests/integration/seo-api-security.test.ts`: bloqueio `401` em todas as APIs `/api/seo/*`.
