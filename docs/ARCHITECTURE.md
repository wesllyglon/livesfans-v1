# Arquitetura Técnica — LivesFans

## 1. Princípios Arquiteturais

1. **Monólito Modular em Next.js:** Frontend e backend (Route Handlers) residem no mesmo projeto Next.js (`src/app/api`), com lógica de domínio isolada em `src/modules/*` e integrações externas em `src/services/*`. Isso simplifica o deploy na **Hostinger Cloud Startup** e permite extração futura para VPS/microsserviços se necessário.
2. **Compatibilidade Hostinger Cloud Startup:**
   - **Sem WebSockets de entrada no Node.js:** Chat em tempo real delegado para **Ably** ou **Pusher**, com autorização de canais no backend e persistência das mensagens no MySQL.
   - **Sem Redis local, Docker ou workers permanentes:** Rate limiting, sessões, prévias e expiração de assinaturas são controlados via MySQL + validações no servidor + webhooks oficiais.
   - **Tráfego de vídeo desacoplado:** A plataforma não hospeda nem retransmite streams; apenas autentica, autoriza e entrega tokens/fontes externas validadas contra SSRF.
3. **Zero Trust no Frontend:**
   - Prévia de 60 segundos controlada pelo relógio do servidor e persistida com constraint `UNIQUE (user_id, live_id)` no MySQL.
   - Liberação de assinatura ocorre exclusivamente após confirmação financeira via webhook validado e consulta ao provedor (Mercado Pago / Stripe).

## 2. Camadas do Sistema

- **`src/app/`**: Roteamento App Router dividido em `(public)`, `(user)`, `admin` e `api`.
- **`src/components/`**: Componentes visuais reutilizáveis organizados por domínio (`ui`, `layout`, `catalog`, `player`, `chat`, `checkout`, `profile`, `admin`).
- **`src/modules/`**: Casos de uso e regras de negócio puras/transacionais.
- **`src/lib/`**: Utilitários transversais (`database`, `auth`, `permissions`, `validation`, `security`, `monitoring`).
- **`src/services/`**: Adaptadores HTTP/SDK para Mercado Pago, Stripe, Google e Ably/Pusher.
