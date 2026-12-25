# SEO_INTERNATIONAL.md — Estratégia Multilíngue e Mercados

- Rotas independentes: `/pt-br/`, `/en/`, `/es/`.
- Slugs localizados: `/pt-br/criadores`, `/en/creators`, `/es/creadores`, `/es/en-vivo`.
- Reciprocidade `hreflang` (`pt-BR`, `en`, `es` + `x-default`) com auto-referência validada por `validateHreflangEquivalence()`.
- Sem redirecionamento forçado por IP; seletor manual em `LanguageSwitcher.tsx`.
- Mercados (`seo_locales`): `pt-BR` ativo por padrão; `en-US`, `es-ES`, `es-MX` e `en` só podem ser ativados quando houver conteúdo traduzido completo (`isComplete: true`).
