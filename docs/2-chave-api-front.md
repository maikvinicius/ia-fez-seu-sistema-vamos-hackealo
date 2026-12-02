# 2 — Chave de API exposta no front

**Branches:** `2-chave-api-front` · `2-chave-api-front-correcao`

## Problema
O botão "Melhorar com IA" chama o provedor de IA **direto do navegador**, com a chave
embutida (`VITE_AI_API_KEY`). Tudo que é `VITE_*` vai para o **bundle público**: a chave
aparece no código-fonte e nos headers da aba Network. Qualquer visitante copia a chave e
gasta a sua conta (ou a usa em outro lugar).

## Como explorar
```bash
git checkout 2-chave-api-front
npm run dev
```
No navegador (logado), abra o **DevTools → Network**, clique em "✨ Melhorar com IA" e
veja a requisição para `/fake-ai/v1/completions` com o header
`Authorization: Bearer sk-proj-FAKE-front-exposta-...`. Ou procure a chave no bundle:
```bash
grep -r "VITE_AI_API_KEY" frontend/dist 2>/dev/null   # após npm run build
```

## Correção (`2-chave-api-front-correcao`)
- O front chama o **nosso backend** (`POST /api/ia/sugestao`).
- A chave do provedor fica **só no servidor** (variável de ambiente do backend) e nunca
  é enviada ao navegador.
- Bônus: o backend aplica rate limit por usuário na rota de IA.
