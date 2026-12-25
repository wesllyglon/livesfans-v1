# Segurança — LivesFans Shield (`docs/SECURITY.md`)

## Camadas de Proteção

1. **Aplicação & Rede:**
   - Content Security Policy (CSP), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy` e `HSTS` via `src/middleware.ts` e `next.config.ts`.
   - Proteção contra SQL Injection via Prisma ORM com queries parametrizadas.
   - Validação de entrada com Zod em todos os endpoints REST.
   - Rate limiting contra brute force em login, cadastro, recuperação de senha e chat (`src/lib/security/rate-limit.ts`).
   - Proteção anti-SSRF rigorosa em URLs de transmissão, capas e publicidade (`src/lib/security/url-validator.ts`).
2. **Conteúdo & Prévia:**
   - Tokens temporários HMAC-SHA256 com expiração no servidor (`src/modules/streaming/playback-token.ts`).
   - Prévia única de 60s persistida no MySQL com `UNIQUE (user_id, live_id)` e cálculo no relógio do servidor.
   - Limite de sessões simultâneas (`enforceConcurrentSessionLimit`) e watermark discreta.
   - Nota de transparência: nenhuma plataforma web pode garantir impossibilidade absoluta de gravação externa de tela; o sistema foca em controle de acesso, expiração e rastreabilidade.
3. **Administração & LGPD:**
   - RBAC granular (`requireAdmin`), suporte a MFA TOTP RFC 6238 (`src/lib/security/totp.ts`), auditoria imutável (`admin_audit_logs`), registro de consentimentos (`consent_records`) e anonimização de conta (`deleteUserAccountLgpd`).
