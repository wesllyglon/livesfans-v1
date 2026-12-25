# ARCHITECTURE_AUDIT.md — LivesFans.com (Fase 0)

**Data da Auditoria:** 2026-12-25  
**Diretório do Projeto:** `d:\livesfans-v2`  
**Domínio Alvo:** `https://livesfans.com`  
**Objetivo:** Mapeamento completo da arquitetura atual antes da implementação incremental do **LIVESFANS SEO INTELLIGENCE ENGINE**.

---

## 1. Visão Geral do Projeto
- **Framework Full-Stack:** Next.js `16.5.3` (App Router + Turbopack + `output: "standalone"` em `next.config.ts`)
- **Linguagem:** TypeScript (`^5`), React `19.3.1`
- **Estilização:** Tailwind CSS `4.3.3`, fontes `Inter` e `Poppins` (`next/font/google`), paleta principal `#8B5CF6` / `#6D28D9`
- **Validação:** Zod (`^4.6.7`)
- **Testes:** Vitest (`^3.2.7`) — 25 arquivos / 54 testes passando

---

## 2. Frontend e Backend
- **Frontend (`src/app` e `src/components`):**
  - App Router organizado em route groups: `(public)`, `(user)` e `admin`.
  - Componentes modulares em `src/components/{admin,auth,catalog,chat,checkout,layout,player,profile,ui}`.
  - Player HLS/M3U8/Embed com `hls.js` (`^1.7.5`).
  - `src/app/layout.tsx` define `<html lang="pt-BR">` e `metadata` estática global.
- **Backend (`src/app/api`, `src/modules`, `src/services`, `src/lib`):**
  - Route Handlers REST em `src/app/api/**`.
  - Regras de negócio desacopladas em `src/modules/{advertisements,analytics,appearance,authentication,chat,external-lives,lives,notifications,payments,previews,security,streaming,subscriptions,users}`.
  - Integrações externas em `src/services/{ably,google,mercadopago,stripe}`.
  - Middleware HTTP em `src/middleware.ts` aplicando headers de segurança (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`). *(Nota: Next.js 16 emite aviso de deprecação de `middleware.ts` em favor de `proxy.ts`).*

---

## 3. Banco de Dados e ORM
- **Banco de Dados:** MySQL 8.0+
- **ORM:** Prisma (`@prisma/client` e `prisma` `^6.19.3`)
- **Cliente Singleton:** `src/lib/database/prisma.ts`
- **Schema:** `prisma/schema.prisma` (717 linhas)
- **Seed:** `prisma/seed.ts` (protegido contra criação de contas demo em `NODE_ENV=production`)
- **Status Local:** Não há `.env` configurado no workspace atual e o MySQL local (`127.0.0.1:3306`) não está ativo.

---

## 4. Sistema de Autenticação e Autorização
- **Autenticação:** Auth.js (`next-auth@^5.0.0-beta.32`) em `src/lib/auth/auth.ts`
  - Estratégia `jwt` (7 dias)
  - Provedores: `Credentials` (e-mail + senha com `bcryptjs` 12 rounds) e `Google` OAuth (quando `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão definidos)
  - Controle de maioridade (`isAdultVerified` / `adultVerifiedAt`), `UserStatus` (`ACTIVE`, `SUSPENDED`, `BLOCKED`, `DELETED`) e `UserSession`
- **RBAC (`src/lib/permissions/rbac.ts`):**
  - Papéis: `SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `FINANCE`
  - Permissões granulares (`RolePermission`), MFA TOTP (`src/lib/security/totp.ts`) e auditoria (`AdminAuditLog`).

---

## 5. Tabelas Existentes (`prisma/schema.prisma`)
Total de **27 modelos** mapeados em MySQL:
- **Usuários & Sessões:** `User` (`users`), `UserProfile` (`user_profiles`), `UserAccount` (`user_accounts`), `VerificationToken` (`verification_tokens`), `PasswordResetToken` (`password_reset_tokens`), `UserSession` (`user_sessions`)
- **Admin & Segurança:** `Role` (`roles`), `Permission` (`permissions`), `RolePermission` (`role_permissions`), `Admin` (`admins`), `AdminAuditLog` (`admin_audit_logs`), `SecurityEvent` (`security_events`), `ConsentRecord` (`consent_records`), `Notification` (`notifications`)
- **Catálogo de Lives:** `LiveCategory` (`live_categories`), `LiveTag` (`live_tags`), `Live` (`lives`), `LiveTagLink` (`live_tag_links`)
- **Acesso, Prévia & Assinaturas:** `LivePreview` (`live_previews`), `LiveSubscription` (`live_subscriptions`), `LiveAccessLog` (`live_access_logs`)
- **Pagamentos & Webhooks:** `Payment` (`payments`), `PaymentWebhook` (`payment_webhooks`)
- **Chat & Moderação:** `ChatRoom` (`chat_rooms`), `ChatMessage` (`chat_messages`), `ChatModeration` (`chat_moderation`)
- **Publicidade & Aparência:** `Advertisement` (`advertisements`), `AdvertisementImpression` (`advertisement_impressions`), `AdvertisementClick` (`advertisement_clicks`), `Banner` (`banners`), `SiteSetting` (`site_settings`), `HomepageSection` (`homepage_sections`)

---

## 6. Rotas Existentes (`src/app`)
- **Públicas (`(public)`):**
  - `/`, `/ao-vivo`, `/categorias`, `/detalhes`, `/lives`, `/lives/[slug]`, `/checkout`, `/login`, `/cadastro`, `/privacidade`, `/termos`
- **Área do Usuário (`(user)`):**
  - `/minha-conta`, `/minhas-lives`, `/historico`, `/notificacoes`, `/configuracoes`
- **Painel Admin (`/admin`):**
  - `/admin/dashboard`, `/admin/lives`, `/admin/categorias`, `/admin/usuarios`, `/admin/assinaturas`, `/admin/pagamentos`, `/admin/chat`, `/admin/anuncios`, `/admin/aparencia`, `/admin/seguranca`, `/admin/relatorios`, `/admin/configuracoes`
- **API (`/api`):**
  - `/api/health`
  - `/api/auth/[...nextauth]`, `/api/auth/register`, `/api/auth/verify-email`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/sessions`
  - `/api/lives`, `/api/external-lives`, `/api/advertisements`
  - `/api/previews/authorize`, `/api/streaming/playback`
  - `/api/payments/mercadopago/pix`, `/api/payments/stripe/checkout`, `/api/payments/status`
  - `/api/webhooks/mercadopago`, `/api/webhooks/stripe`
  - `/api/subscriptions`, `/api/subscriptions/[id]/cancel`
  - `/api/chat/token`, `/api/chat/messages`, `/api/chat/moderate`
  - `/api/users/me`
  - `/api/admin/{advertisements,appearance,categories,lives,payments,reports,users}`

---

## 7. Painel Administrativo
- Layout em `src/app/admin/layout.tsx` protegido por `getCurrentUserSession()` + verificação de `user.adminRole`.
- Menu lateral (`adminNav`) com 12 itens atualmente; pronto para receber o grupo/menu **SEO INTELLIGENCE** de forma incremental sem alterar os módulos existentes.

---

## 8. Cadastro de Lives, Criadores e Categorias
- **Lives:** Gerenciadas via `/admin/lives` e `/api/admin/lives` (`src/modules/lives/admin-service.ts`), com validação anti-SSRF (`src/lib/security/url-validator.ts`), preços BRL/USD, `accessDurationHours`, `isRecurring`, `playerType` (`HLS`, `M3U8`, `EMBED`, `HTTPS`) e `status` (`DRAFT`, `SCHEDULED`, `PUBLISHED`, `UNPUBLISHED`, `ARCHIVED`).
- **Categorias:** Gerenciadas via `LiveCategory` (`/admin/categorias` e `/api/admin/categories`), com `name`, `slug`, `description`, `sortOrder`, `isActive`.
- **Criadores:** **Lacuna identificada** — não existe tabela `Creator` nem cadastro administrativo de criadores no `schema.prisma` atual. Criadores aparecem apenas em integrações externas (`src/modules/external-lives`) ou no conteúdo descritivo das lives. Será necessário adicionar o modelo `Creator` (com vínculo opcional `Live.creatorId`) de forma retrocompatível nas fases de SEO.

---

## 9. Checkout, Pagamentos e Assinaturas
- **Checkout:** `/checkout?live={slug}` (`src/app/(public)/checkout/page.tsx` + `src/components/checkout/CheckoutClient.tsx`).
- **Mercado Pago (PIX):** `/api/payments/mercadopago/pix` + webhook `/api/webhooks/mercadopago` (HMAC-SHA256 + idempotência + consulta oficial + revogação de assinatura em `refunded`/`charged_back`).
- **Stripe (Cartão/Recorrência):** `/api/payments/stripe/checkout` + webhook `/api/webhooks/stripe` (`checkout.session.completed`, `invoice.paid`/`invoice.payment_succeeded`, `customer.subscription.deleted`, `invoice.payment_failed`, `charge.refunded`).
- **Assinaturas:** `src/modules/subscriptions/service.ts` ativa `LiveSubscription` via `activateSubscriptionAfterPayment()`, controla expiração e libera playback (`src/modules/previews/service.ts`) e chat (`src/modules/chat/service.ts`).

---

## 10. Hospedagem, Tarefas Agendadas e Recursos Disponíveis
- **Hospedagem Alvo:** Hostinger Cloud Startup (`docs/HOSTINGER_DEPLOY.md`) — Node.js 20+ (`next build` standalone), MySQL 8+, Cloudflare CDN/WAF.
- **Limitações de Infraestrutura:** Sem Redis e sem workers permanentes dedicados no Node.js (por isso chat usa Ably/Pusher via HTTP/WebSocket gerenciado).
- **Tarefas Agendadas:** Atualmente **não há** sistema de cron/fila persistente implementado. Para a Fase 11 (SEO Automation Center), recomenda-se endpoints protegidos por segredo de cron (`CRON_SECRET`) acionados via Cron Job do hPanel/Cloudflare + tabela de fila persistente no MySQL com lock/controle de tentativas.

---

## 11. Estado de SEO Atual (Baseline)
- Apenas `metadata` estática em `src/app/layout.tsx` (`lang="pt-BR"`, `robots: index/follow`).
- **Ausente atualmente:** `sitemap.xml`, `robots.txt`, `canonical`, `hreflang` (`/pt-br/`, `/en/`, `/es/`), Open Graph/Twitter dinâmicos, Schema.org JSON-LD, `<meta name="rating" content="adult">`, blog/Content Studio, módulo de IA SEO, auditoria técnica, redirects e analytics SEO.
