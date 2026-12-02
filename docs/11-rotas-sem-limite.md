# 11 — Rotas caras sem limite de uso

**Branches:** `11-rotas-sem-limite` · `11-rotas-sem-limite-correcao`

## Problema
A rota de relatório é **cara** (processamento síncrono que bloqueia o event loop do Node) e
**não tem limite**: sem rate limit, sem teto de concorrência, sem cache, e o cliente ainda
escolhe o tamanho (`meses`). Poucas requisições simultâneas **derrubam a API inteira** — até
o `/api/health` para de responder. É negação de serviço por exaustão de recurso (DoS / falta de rate limiting).

## Como explorar
```bash
git checkout 11-rotas-sem-limite
npm run dev
# em outro terminal:
cd backend && npm run flood
```
O script dispara várias chamadas simultâneas em `/api/relatorios/anual?meses=60` e mede a
latência do `/api/health` ao mesmo tempo: o health **trava** enquanto a rota cara monopoliza o servidor.

## Correção (`11-rotas-sem-limite-correcao`)
- **Rate limit** por usuário (ex.: 3 relatórios/min → 429).
- **Teto de concorrência** global (ex.: 2 simultâneos → 503 com `Retry-After`).
- **Cache** do resultado por alguns segundos.
- **Entrada validada** (`meses` limitado a 1–12). Idealmente, mover o trabalho pesado para
  uma **fila/worker** fora do processo que atende HTTP.
