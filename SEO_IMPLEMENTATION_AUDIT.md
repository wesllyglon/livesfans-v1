# SEO_IMPLEMENTATION_AUDIT.md — LivesFans SEO Intelligence Engine

**Data:** 2026-12-25  
**Domínio Alvo:** `https://livesfans.com`  
**Repositório:** `d:\livesfans-v2`  
**Ambiente Alvo:** Hostinger Cloud Startup (Node.js 20+, MySQL 8+, Cloudflare CDN/WAF)

---

## 1. Arquitetura Existente Verificada

### Stack & Runtime
- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `output: "standalone"` em `next.config.ts`)
- **Linguagem:** TypeScript `^5`, React `19.3.1`, Tailwind CSS `4.3.3`
- **Banco de Dados & ORM:** MySQL 8+ com Prisma `^6.19.3` (`prisma/schema.prisma`, cliente singleton em `src/lib/database/prisma.ts`)
- **Autenticação & RBAC:** Auth.js (`next-auth@^5.0.0-beta.32`) em `src/lib/auth/auth.ts` (`Credentials` + `Google OAuth`), `src/lib/permissions/rbac.ts` (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `FINANCE`) e MFA TOTP (`src/lib/security/totp.ts`).
- **Segurança HTTP:** `src/middleware.ts` com CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e `HSTS`.
- **Pagamentos & Assinaturas:** Mercado Pago PIX (`/api/payments/mercadopago/pix` + webhook idempotente) e Stripe Checkout/Recorrência (`/api/payments/stripe/checkout` + webhook idempotente), ativação/revogação via `LiveSubscription` (`src/modules/subscriptions/service.ts`).
- **Testes:** Vitest `^3.2.7` (`28` arquivos / `68` testes passando atualmente).

### Base SEO Já Implementada no Repositório
1. **Modelos Prisma iniciais:** `Creator`, `SeoGlobalSetting`, `SeoMetadata`, `SeoKeyword`, `LiveTranslation`, `LiveCategoryTranslation`, `CreatorTranslation`.
2. **Módulo `src/modules/seo/`:**
   - `constants.ts`, `types.ts`, `validator.ts`, `metadata-builder.ts`, `service.ts`
   - `i18n.ts`, `dictionaries.ts`, `localized-content.ts`
   - `keyword-service.ts` (com CSVs de `2.126` + `10.000` palavras-chave em `prisma/data/`)
3. **Rotas & Componentes SEO iniciais:**
   - `src/app/robots.ts`, `src/app/sitemaps/[locale]/route.ts`
   - `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/[section]/page.tsx`
   - `src/components/seo/{Breadcrumbs,JsonLd,LanguageSwitcher}.tsx`

---

## 2. Lacunas para o Escopo Enterprise (Seções 3 a 18)

| Área | Status Atual | O que falta implementar |
| :--- | :--- | :--- |
| **Banco de Dados SEO** | Parcial (6 modelos) | Completar tabelas: `seo_keyword_groups`, `seo_keyword_history`, `seo_content`, `seo_content_versions`, `seo_audits`, `seo_issues`, `seo_redirects`, `seo_sitemaps`, `seo_backlinks`, `seo_integrations`, `seo_ai_jobs`, `seo_automation_logs`, `seo_locales`, `seo_approval_queue` + `seo_pages` / `seo_settings`. |
| **Sitemap Index & XMLs** | Parcial (`/sitemaps/[locale]`) | `/sitemap.xml` (index), `/sitemaps/lives.xml`, `/sitemaps/creators.xml`, `/sitemaps/categories.xml`, `/sitemaps/articles.xml`, `/sitemaps/images.xml` + validação/histórico no DB. |
| **Redirects & 404** | Ausente | Tabela `seo_redirects` (301/302/410), resolução no middleware/Next, página 404 customizada multilíngue. |
| **Creator SEO** | Modelo base `Creator` | Páginas públicas `/[locale]/criadores/[slug]` (e `/criador/[slug]`), JSON-LD `Person`/`ProfilePage`, quality gate anti-perfil vazio. |
| **Keyword Intelligence AI** | Tabela `seo_keywords` + CSV | Grupos semânticos, scoring de oportunidade, canibalização, mapeamento Keyword→URL, histórico de posições e adaptadores externos configuráveis. |
| **AI Content Engine** | Ausente | Provedor agnóstico (OpenAI/Gemini/Anthropic configurável), fila `seo_ai_jobs`, workflow editorial (`RESEARCH → BRIEF → AI → REVIEW → APPROVAL → PUBLISH`), versionamento e reversão. |
| **International SEO** | `/pt-br/`, `/en/`, `/es/` | Suporte a mercados `pt-BR`, `en-US`, `es-ES`, `es-MX`, `en`, relatórios por mercado e ativação controlada por idioma. |
| **Google & Bing Integrations** | Ausente | OAuth + armazenamento criptografado para Search Console, GA4 e Bing Webmaster Tools. |
| **SEO Automation Center** | Ausente | Endpoints `/api/seo/automation` protegidos por `CRON_SECRET` + fila persistente no MySQL (compatível com Hostinger Cloud Startup sem Redis obrigatório). |
| **Backlink Intelligence** | Ausente | `seo_backlinks`, status, anchor text, detecção de links quebrados e oportunidades de outreach. |
| **SEO Control Center (Admin)** | Ausente | Menu `SEO INTELLIGENCE` no `/admin` com as 20 seções em interface dark SaaS + APIs `/api/seo/*`. |

---

## 3. Riscos e Restrições Críticas
1. **Hostinger Cloud Startup:** Sem garantia de Redis ou workers permanentes; filas e automações devem persistir no MySQL e rodar em lotes via cron HTTP protegido.
2. **MySQL Local Offline:** Não há `.env` com `DATABASE_URL` neste ambiente no momento; migrations serão geradas e validadas sintaticamente no `schema.prisma`, ficando prontas para `prisma migrate deploy` assim que o MySQL estiver conectado.
3. **Preservação Obrigatória:** Nenhuma tabela existente, rota de checkout (PIX/Stripe), player HLS, prévia 60s, chat Ably ou autenticação Auth.js será alterada de forma destrutiva.
4. **Compliance Adulto (+18):** Uso estrito de `<meta name="rating" content="adult">`, `<video:family_friendly>no</video:family_friendly>`, sem cloaking, sem expor URLs privadas ou streams pagos no sitemap.
