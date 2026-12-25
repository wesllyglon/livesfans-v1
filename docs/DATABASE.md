# Documentação do Banco de Dados (MySQL + Prisma)

## Visão Geral

O banco de dados do **LivesFans** utiliza **MySQL 8.0+** gerenciado via **Prisma ORM** ([prisma/schema.prisma](../prisma/schema.prisma)).

## Grupos de Tabelas

1. **Identidade, Autenticação & Sessões:**
   - `users`, `user_profiles`, `user_accounts`, `verification_tokens`, `password_reset_tokens`, `user_sessions`
2. **Administração & RBAC:**
   - `roles`, `permissions`, `role_permissions`, `admins`, `admin_audit_logs`
3. **Catálogo & Transmissões Externas:**
   - `live_categories`, `live_tags`, `live_tag_links`, `lives`
4. **Prévia de 60s, Assinaturas & Acesso:**
   - `live_previews` (constraint `UNIQUE (user_id, live_id)` garantindo uma única prévia por usuário/live)
   - `live_subscriptions`, `live_access_logs`
5. **Pagamentos & Webhooks:**
   - `payments`, `payment_webhooks` (constraint `UNIQUE (provider, event_id)` garantindo idempotência)
6. **Chat em Tempo Real & Moderação:**
   - `chat_rooms`, `chat_messages`, `chat_moderation`
7. **Publicidade, Banners & Construtor Visual:**
   - `advertisements`, `advertisement_impressions`, `advertisement_clicks`, `banners`, `site_settings`, `homepage_sections`
8. **Segurança, Notificações & LGPD:**
   - `security_events`, `notifications`, `consent_records`

## Comandos

```bash
# Validar schema
npx prisma validate

# Gerar Prisma Client
npm run prisma:generate

# Criar e aplicar migration em desenvolvimento (com MySQL ativo)
npm run prisma:migrate

# Aplicar migrations em produção (Hostinger)
npm run prisma:deploy
```
