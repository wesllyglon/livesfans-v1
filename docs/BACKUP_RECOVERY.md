# Plano de Backup e Recuperação — LivesFans

## 1. Estratégia de Backup (MySQL + Código)

- **Banco de Dados MySQL (Hostinger hPanel):**
  - Ativar backups automáticos diários no hPanel da Hostinger (retenção mínima de 7 a 30 dias).
  - Exportação lógica diária recomendada via `mysqldump --single-transaction --routines --triggers` armazenada em bucket externo criptografado.
- **Código-Fonte & Configurações:**
  - Código versionado em repositório Git privado (sem `.env`, chaves ou segredos).
  - Variáveis de ambiente documentadas em cofre seguro (1Password/Bitwarden) separadas por ambiente (staging/produção).

## 2. Plano de Recuperação de Desastres (RTO / RPO)

1. **Corrupção ou Perda de Dados no MySQL:**
   - Colocar a aplicação em modo de manutenção via Cloudflare.
   - Restaurar o snapshot mais recente no hPanel ou importar o último `mysqldump` validado.
   - Executar `npm run prisma:deploy` para garantir integridade de schema.
2. **Falha na Aplicação Node.js (Hostinger Cloud Startup):**
   - Realizar redeploy do último tag estável (`npm ci && npm run prisma:generate && npm run build`).
   - Validar `GET /api/health` retornando HTTP `200`.
3. **Rotação de Segredos Comprometidos:**
   - Rotacionar `AUTH_SECRET`, `STREAM_TOKEN_SECRET`, chaves do Mercado Pago, Stripe e Ably no painel da Hostinger e reiniciar a aplicação.
