# LivesFans

Plataforma premium de descoberta, visualização e assinatura individual de transmissões ao vivo externas destinadas exclusivamente a adultos (18+), otimizada para **Hostinger Cloud Startup**.

## Stack Tecnológica

- **Frontend & Backend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Validação:** Zod
- **Banco de Dados:** MySQL + Prisma ORM
- **Autenticação:** Auth.js (Credenciais + Google OAuth)
- **Chat em Tempo Real:** Ably ou Pusher (sem WebSockets locais no servidor Node.js)
- **Pagamentos:** Mercado Pago (PIX / Checkout) e Stripe (Cartões / Recorrência)
- **Testes:** Vitest

## Estrutura de Pastas

- `src/app/(public)` — Rotas públicas (catálogo, detalhes, checkout, login, cadastro, termos, privacidade)
- `src/app/(user)` — Área do usuário (minha conta, minhas lives, histórico, configurações, notificações)
- `src/app/admin` — Painel Administrativo Master e Construtor Visual
- `src/app/api` — Route Handlers REST modulares (`/api/health`, `/api/lives`, `/api/previews`, etc.)
- `src/modules` — Regras de negócio desacopladas por domínio
- `src/lib` — Infraestrutura compartilhada (database, auth, permissions, validation, security)
- `src/services` — Integrações externas (Mercado Pago, Stripe, Google, Ably)
- `prisma/` — Schema MySQL e migrations
- `tests/` — Testes unitários, de integração, E2E e segurança
- `docs/` — Documentação de arquitetura e implantação na Hostinger

## Scripts

```bash
npm run dev             # Ambiente de desenvolvimento
npm run build           # Build de produção (standalone)
npm run start           # Inicia servidor de produção
npm run lint            # Verificação ESLint
npm test                # Executa suíte Vitest
npm run prisma:generate # Gera Prisma Client
```

## Documentação Completa

- [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Progresso de todas as 15 fases
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Arquitetura técnica modular e compatibilidade Hostinger
- [docs/DATABASE.md](./docs/DATABASE.md) — Schema MySQL e tabelas Prisma
- [docs/API.md](./docs/API.md) — Referência dos endpoints REST
- [docs/PAYMENTS.md](./docs/PAYMENTS.md) — Mercado Pago (PIX) e Stripe (Internacional)
- [docs/CHAT.md](./docs/CHAT.md) — Chat em tempo real com Ably e moderação
- [docs/SECURITY.md](./docs/SECURITY.md) — LivesFans Shield, MFA TOTP e LGPD
- [docs/ADMIN_MANUAL.md](./docs/ADMIN_MANUAL.md) — Manual administrativo
- [docs/HOSTINGER_DEPLOY.md](./docs/HOSTINGER_DEPLOY.md) — Implantação na Hostinger Cloud Startup
- [docs/BACKUP_RECOVERY.md](./docs/BACKUP_RECOVERY.md) — Plano de backup e recuperação
- [docs/PRODUCTION_CHECKLIST.md](./docs/PRODUCTION_CHECKLIST.md) — Checklist final de produção
