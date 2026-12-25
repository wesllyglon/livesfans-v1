# Documentação da API REST — LivesFans

## 1. Saúde & Catálogo Público

- `GET /api/health` — Status do serviço e target Hostinger Cloud Startup.
- `GET /api/lives?q=&category=&featured=&sort=&cursor=&limit=` — Catálogo paginado por cursor (não expõe `streamUrl`).
- `GET /api/advertisements?position=` / `POST /api/advertisements` — Anúncios ativos e registro de impressões/cliques.

## 2. Autenticação & Sessões

- `GET/POST /api/auth/[...nextauth]` — Auth.js (Credenciais e Google OAuth).
- `POST /api/auth/register` — Cadastro com verificação 18+ e registro de consentimentos LGPD.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Recuperação de senha.
- `POST /api/auth/verify-email` — Verificação de e-mail por token.
- `GET/DELETE /api/auth/sessions` — Listagem e encerramento de sessões/dispositivos.

## 3. Player, Prévia 60s & Assinaturas

- `POST /api/previews/authorize` — Autoriza assinatura ativa ou prévia única de 60s (relógio do servidor + `UNIQUE (user_id, live_id)`).
- `GET /api/streaming/playback?token=` — Valida token HMAC temporário e entrega fonte de reprodução.
- `GET /api/subscriptions` — Biblioteca do usuário (ativas, expiradas, prévias, pagamentos, logs).
- `POST /api/subscriptions/[id]/cancel` — Cancelamento pelo próprio usuário.
- `GET/PATCH/DELETE /api/users/me` — Perfil, preferências e exclusão/anonimização LGPD.

## 4. Pagamentos & Webhooks

- `POST /api/payments/mercadopago/pix` — Gera cobrança PIX (Mercado Pago).
- `GET /api/payments/status?paymentId=` — Consulta situação oficial do pagamento no banco.
- `POST /api/webhooks/mercadopago` — Webhook HMAC-SHA256 + idempotência + consulta oficial na API MP.
- `POST /api/payments/stripe/checkout` — Gera Stripe Checkout Session (único ou recorrente).
- `POST /api/webhooks/stripe` — Webhook `stripe-signature` + idempotência.

## 5. Chat em Tempo Real (Ably)

- `POST /api/chat/token` — Emite `TokenRequest` restrito ao canal privado da live autorizada.
- `GET/POST/DELETE /api/chat/messages` — Histórico, envio antispam e exclusão por moderação.
- `POST /api/chat/moderate` — Denúncias (`REPORT`) e ações administrativas (`WARN`, `MUTE`, `BAN`).

## 6. Administração Master (RBAC)

- `GET/POST /api/admin/lives`, `PATCH/DELETE /api/admin/lives/[id]`, `POST /api/admin/lives/[id]/duplicate`
- `GET/POST /api/admin/categories`
- `GET /api/admin/users`, `PATCH /api/admin/users/[id]`
- `POST /api/admin/payments/[id]/refund`
- `GET /api/admin/reports/export` (CSV)
- `GET/POST /api/admin/advertisements`, `PATCH/DELETE /api/admin/advertisements/[id]`
- `GET/PATCH/POST /api/admin/appearance` (Construtor Visual: rascunho e publicação)
