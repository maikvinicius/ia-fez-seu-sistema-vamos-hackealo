# 10 — Pagamento e plano controlados pelo cliente

**Branches:** `10-pagamento-no-cliente` · `10-pagamento-no-cliente-correcao`

## Problema
O checkout confia no **valor enviado pelo cliente**. O front manda `{ plano, valor, cartao }`
e o backend cobra exatamente esse `valor` e libera o plano. Então dá para assinar o
Enterprise (R$ 499,90) pagando **R$ 0,01**.

## Como explorar
```bash
git checkout 10-pagamento-no-cliente
npm run dev
```
No Burp Suite, intercepte o `POST /api/assinatura/checkout` e troque o `valor`. Ou via curl:
```bash
curl -s localhost:3001/api/assinatura/checkout -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' -H 'X-Requested-With: VibeCRM' \
  -d '{"plano":"enterprise","valor":0.01,"cartao":{"numero":"4242424242424242"}}'
# -> {"ok":true,"plano":"enterprise","valorCobrado":0.01}
```

## Correção (`10-pagamento-no-cliente-correcao`)
- O **preço é do servidor** (tabela de planos no backend). Qualquer `valor` enviado pelo
  cliente é **ignorado**.
- Só libera o plano se o gateway confirmar a cobrança do **valor cheio** do plano.
- Em produção: confirmar o pagamento por **webhook assinado** do gateway, não pela resposta do browser.
