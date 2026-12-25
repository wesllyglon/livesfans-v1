# SEO_DEPLOYMENT.md — Deploy na Hostinger Cloud Startup

1. Configure no painel Node.js da Hostinger:
   - `DATABASE_URL` (MySQL 8+)
   - `NEXT_PUBLIC_APP_URL="https://livesfans.com"`
   - `AUTH_URL="https://livesfans.com"`
   - `AUTH_SECRET` e `SEO_ENCRYPTION_KEY` (mínimo 32 caracteres aleatórios)
   - `CRON_SECRET` (segredo para os agendamentos HTTP)
2. Execute:
   - `npm ci`
   - `npm run prisma:generate`
   - `npm run prisma:deploy`
   - `npx tsx prisma/seed.ts`
   - `npm run build`
3. Valide `/api/health`, `/robots.txt` e `/sitemap.xml`.
