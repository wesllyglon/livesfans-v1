# SEO_AUTOMATION.md — Rotinas Agendadas (Hostinger Cron)

Compatível com **Hostinger Cloud Startup** (sem Redis/workers permanentes):
- Endpoint: `POST /api/seo/automation` com header `x-cron-secret: <CRON_SECRET>`.
- **DAILY** (`{"scheduleType":"DAILY"}`): regenera `sitemap.xml` e os 5 sitemaps XML segmentados.
- **WEEKLY** (`{"scheduleType":"WEEKLY"}`): executa auditoria técnica completa (`SeoAudit` + `SeoIssue`).
- **MONTHLY** (`{"scheduleType":"MONTHLY"}`): gera relatório de cobertura internacional (`pt-BR`, `en`, `es`).
- Trava automática impede execução duplicada simultânea dentro da janela de 15 minutos.
