# Documentação do Chat em Tempo Real — LivesFans

## Arquitetura Compatível com Hostinger Cloud Startup

O chat utiliza **Ably REST API + TokenRequest** (`src/services/ably/client.ts`) em conjunto com persistência no **MySQL** (`chat_rooms`, `chat_messages`, `chat_moderation`). Não há abertura de WebSockets de entrada no servidor Node.js.

## Isolamento e Autorização

- Cada transmissão possui um canal dedicado: `livesfans:live:<liveId>`.
- `POST /api/chat/token` e `GET/POST /api/chat/messages` verificam no servidor se o usuário possui assinatura ativa, prévia válida ou perfil administrativo, e se não está banido (`BAN`) ou silenciado (`MUTE`) na sala.
- Filtro antispam bloqueia links externos, flood e caracteres repetitivos, além de aplicar rate limit por usuário/sala.
