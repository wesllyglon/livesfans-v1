# Manual Administrativo — LivesFans

## 1. Acesso ao Painel (`/admin/dashboard`)

Somente usuários vinculados na tabela `admins` com um `Role` válido (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `FINANCE`) acessam o painel administrativo. Todas as ações sensíveis geram registro imutável em `admin_audit_logs`.

## 2. Gestão de Transmissões (`/admin/lives`)

- Cadastre transmissões apenas com links `HTTPS` externos autorizados (o sistema bloqueia automaticamente endereços internos/SSRF).
- Configure preço em BRL e preço internacional opcional, validade (24h, 7d, 30d), tipo de player (`HLS`, `M3U8`, `EMBED`, `HTTPS`) e prévia de 60s.

## 3. Usuários, Financeiro e Moderação

- `/admin/usuarios`: consulte assinaturas, prévias e status 18+; suspenda/bloqueie contas ou conceda acesso manual auditado.
- `/admin/pagamentos` & `/admin/relatorios`: acompanhe transações PIX/Stripe, processe reembolsos e exporte relatórios CSV.
- `/admin/chat`: acompanhe salas, denúncias e aplique silenciamento (`MUTE`) ou banimento (`BAN`).
