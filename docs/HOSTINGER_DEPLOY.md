# Guia de Implantação — Hostinger Cloud Startup

## Requisitos do Ambiente

- **Plano:** Hostinger Cloud Startup (Node.js Web App)
- **Node.js:** v20+ (recomendado v22/v24 LTS)
- **Banco de Dados:** MySQL 8.0+ (gerenciado no hPanel da Hostinger)
- **CDN & WAF:** Cloudflare (proxy ativado com SSL Full/Strict)

## Passos de Deploy

1. **Banco de Dados MySQL:**
   - Crie o banco e o usuário no hPanel da Hostinger.
   - Configure `DATABASE_URL` nas variáveis de ambiente do painel Node.js.
2. **Variáveis de Ambiente:**
   - Copie todas as chaves descritas em `.env.example` para o painel da Hostinger (nunca envie `.env` para o Git).
3. **Build Standalone:**
   - `npm ci`
   - `npm run prisma:generate`
   - `npm run prisma:deploy`
   - `npm run build`
4. **Inicialização:**
   - O Next.js gera `.next/standalone/server.js`.
   - Copie `public/` e `.next/static/` para dentro de `.next/standalone/` caso utilize execução direta via `node .next/standalone/server.js`, ou utilize `npm run start`.
5. **Verificação:**
   - Acesse `https://seudominio.com/api/health` e confirme resposta HTTP `200` com `"status": "ok"`.
