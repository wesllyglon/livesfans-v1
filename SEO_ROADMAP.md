# SEO_ROADMAP.md — LivesFans SEO Intelligence Engine

Sequência incremental de execução em 10 fases:

1. **FASE 1 — Auditoria & Documentação Técnica:** Concluída (`SEO_IMPLEMENTATION_AUDIT.md`, `SEO_ROADMAP.md`).
2. **FASE 2 — Arquitetura de Banco de Dados & SEO Core:** Completar todas as tabelas SEO (`seo_*`) no `schema.prisma` com chaves, índices e retrocompatibilidade + helpers de criptografia de credenciais e auditoria.
3. **FASE 3 — Technical SEO & Sitemap Infrastructure:** `/sitemap.xml` (index), sitemaps segmentados (`lives`, `creators`, `categories`, `articles`, `images`), `Redirect` manager, JSON-LD (`Organization`, `WebSite`, `BroadcastEvent`/`VideoObject` elegível, `Person`) e página 404.
4. **FASE 4 — Creator SEO & Otimização de Páginas Públicas:** Páginas públicas de criadores, lives e categorias com quality gate (não indexar perfis vazios) e compliance adulto.
5. **FASE 5 — Keyword Intelligence AI:** Grupos, scoring engine transparente, detecção de canibalização, mapeamento Keyword→URL, histórico e adaptador de provedor externo.
6. **FASE 6 — AI Content Engine & Content Studio:** Provedor configurável, fila `seo_ai_jobs`, workflow de aprovação administrativa, versionamento (`seo_content_versions`) e reversão.
7. **FASE 7 — International SEO Avançado:** Mercados `pt-BR`, `en-US`, `es-ES`, `es-MX`, `en`, tabela `seo_locales` e controle de ativação por mercado.
8. **FASE 8 — Google Integrations & Organic Analytics:** OAuth Search Console, GA4, Bing Webmaster Tools, funil orgânico (`page_view` → `purchase`/`subscription_start`) sem expor PII.
9. **FASE 9 — SEO Automation Center & Backlink Intelligence:** Jobs diários/semanais/mensais idempotentes via MySQL + gestão de backlinks e auditoria técnica automatizada.
10. **FASE 10 — SEO Control Center (20 seções), Segurança, Performance, Testes & Documentação Final:** Painel dark `SEO INTELLIGENCE` em `/admin/seo`, APIs `/api/seo/*`, suíte de testes completa e `SEO_IMPLEMENTATION_REPORT.md`.
