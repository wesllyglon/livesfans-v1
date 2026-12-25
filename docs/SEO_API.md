# SEO_API.md — Endpoints REST do SEO Intelligence Engine

Todos os endpoints `/api/seo/*` exigem autenticação administrativa (`requireAdmin("appearance:manage")`). `POST /api/seo/automation` também aceita `x-cron-secret`.

- `GET /api/seo/dashboard` — Resumo consolidado de métricas, auditoria, mercados, sitemaps e logs.
- `GET /api/seo/keywords` — Listagem paginada de keywords, score de oportunidade e canibalização.
- `POST /api/seo/keywords/research` — Cadastro de keyword, mapeamento URL e criação de grupos semânticos.
- `GET /api/seo/content` — Artigos editoriais e contagem de versões.
- `POST /api/seo/content/generate` — Executa job de IA (`SeoAiJob`) e envia para `SeoApprovalQueue`.
- `POST /api/seo/content/approve` — Aprova/publica, rejeita ou reverte versão editorial.
- `GET /api/seo/audits` e `POST /api/seo/audits/run` — Histórico de auditorias e disparo manual.
- `GET /api/seo/sitemaps` — Status de geração e validação XML dos sitemaps.
- `GET /api/seo/integrations` e `POST /api/seo/integrations/connect` — Status e conexão criptografada (AES-256-GCM).
- `GET /api/seo/analytics` — Conversões reais no MySQL + Google Search Console (quando conectado).
- `GET /api/seo/automation` e `POST /api/seo/automation` — Logs e execução `DAILY`, `WEEKLY`, `MONTHLY`, `MANUAL`.
