# Checklist de Produção — LivesFans (Hostinger Cloud Startup)

- [ ] **Banco MySQL:** Instância MySQL 8+ criada no hPanel e `DATABASE_URL` configurada.
- [ ] **Migrations:** `npm run prisma:deploy` executado com sucesso e `npx prisma db seed` aplicado para papéis RBAC e categorias iniciais.
- [ ] **Segredos & Auth:** `AUTH_SECRET` e `STREAM_TOKEN_SECRET` gerados com alta entropia (`openssl rand -base64 32`); `AUTH_URL` e `NEXT_PUBLIC_APP_URL` apontando para o domínio `https://` oficial.
- [ ] **Google OAuth:** `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` configurados com URI de callback `https://seudominio.com/api/auth/callback/google`.
- [ ] **Mercado Pago:** `MERCADOPAGO_ACCESS_TOKEN` e `MERCADOPAGO_WEBHOOK_SECRET` de produção configurados; webhook apontando para `https://seudominio.com/api/webhooks/mercadopago`.
- [ ] **Stripe:** `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET` de produção configurados; webhook apontando para `https://seudominio.com/api/webhooks/stripe`.
- [ ] **Chat Ably:** `ABLY_API_KEY` configurada.
- [ ] **Cloudflare:** DNS proxied ativado, SSL/TLS em modo `Full (Strict)`, WAF e Rate Limiting de borda habilitados.
- [ ] **Admin Inicial:** Primeiro usuário administrador promovido na tabela `admins` com papel `SUPER_ADMIN` e MFA ativado.
- [ ] **Verificação Final:** `GET /api/health` retornando `200 OK`, teste completo de prévia 60s, PIX/Stripe e chat em produção.
