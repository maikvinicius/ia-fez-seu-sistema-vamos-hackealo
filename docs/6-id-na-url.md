# 6 — Troca de ID na URL (IDOR / BOLA)

**Branches:** `6-id-na-url` · `6-id-na-url-correcao`

## Problema
A API `GET /api/faturas/:id` busca a fatura **só pelo id**, sem checar o dono. O front
"protege" escondendo os links de quem não é dono, mas o **backend entrega qualquer id**.
É o clássico IDOR / Broken Object Level Authorization — a vulnerabilidade nº 1 da OWASP API.

## Como explorar
```bash
git checkout 6-id-na-url
npm run dev
```
Logado como `ana@cliente.dev` (dona das faturas 1 e 2), leia as dos outros:
```bash
# com o token da Ana:
curl -s localhost:3001/api/faturas/3 -H "authorization: Bearer $TOKEN"   # fatura sigilosa do Bruno (R$ 48.000)
curl -s localhost:3001/api/faturas/4 -H "authorization: Bearer $TOKEN"
```
No navegador, basta trocar o número na URL: `/faturas/3`, `/faturas/4`... Dá para
**varrer todos os ids** num loop e baixar a base inteira.

## Correção (`6-id-na-url-correcao`)
- O backend verifica **propriedade**: a fatura só é retornada se `f.user_id === req.user.id`
  (ou o usuário for admin). Caso contrário, **404** (nem revela que o id existe).
- A mesma checagem vale para comentários e qualquer recurso "por id".
