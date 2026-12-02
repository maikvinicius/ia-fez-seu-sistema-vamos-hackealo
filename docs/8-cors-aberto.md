# 8 — CORS aberto

**Branches:** `8-cors-aberto` · `8-cors-aberto-correcao`

## Problema
O backend usa `cors({ origin: true, credentials: true })` — ou seja, **reflete qualquer
origem** e ainda permite enviar cookies. Um site de terceiro aberto pela vítima (que está
logada no VibeCRM no mesmo navegador) consegue **ler a API com a sessão dela** e exfiltrar
os dados.

## Como explorar
```bash
git checkout 8-cors-aberto
npm run dev
npm run attacker        # site malicioso em http://localhost:6666
```
1. Logue no VibeCRM (http://localhost:5173).
2. Em outra aba, abra **http://localhost:6666** (o "cupom").
3. A página chama `localhost:3001` com `credentials: include`, lê suas faturas e envia para
   o servidor do atacante. Veja o resultado em **http://localhost:6666/coletado**.

## Correção (`8-cors-aberto-correcao`)
- CORS com **allowlist** de origens confiáveis (só `http://localhost:5173`).
- Origem desconhecida → o navegador **bloqueia** a leitura. A mesma página de ataque passa
  a cair no `catch` com erro de CORS.
- Reforço de defesa em profundidade: header obrigatório `X-Requested-With` força preflight.
