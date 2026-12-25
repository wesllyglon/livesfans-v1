# Documentação de Pagamentos — LivesFans

## Provedores Independentes

1. **Mercado Pago (Brasil — PIX):**
   - Módulo: `src/services/mercadopago/client.ts` e `src/modules/payments/mercadopago-service.ts`
   - Checkout: `POST /api/payments/mercadopago/pix`
   - Webhook: `POST /api/webhooks/mercadopago` (valida `x-signature` HMAC-SHA256, deduplica via `payment_webhooks` e consulta `GET /v1/payments/{id}` antes de liberar acesso).

2. **Stripe (Internacional — Cartões e Recorrência):**
   - Módulo: `src/services/stripe/client.ts` e `src/modules/payments/stripe-service.ts`
   - Checkout: `POST /api/payments/stripe/checkout` (suporta pagamento único e assinatura mensal recorrente quando `live.isRecurring = true`).
   - Webhook: `POST /api/webhooks/stripe` (valida `stripe-signature` HMAC-SHA256 com tolerância de 300s e deduplica via `payment_webhooks`).

## Segurança Financeira

- Nenhum número de cartão ou CVV é coletado ou armazenado pelo LivesFans.
- Nenhuma assinatura é liberada pelo retorno visual do navegador (`success_url`); somente webhooks criptograficamente validados liberam acesso.
