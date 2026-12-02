# 4 — Login sem JWT (sessão no localStorage)

**Branches:** `4-login-sem-jwt` · `4-login-sem-jwt-correcao`

## Problema
O login apenas confere a senha e responde "sucesso". Não existe token de sessão: o front
guarda o usuário no `localStorage` e, a cada request, manda um header `x-user-id`. O
**servidor acredita** nesse id. Ou seja, o cliente declara quem é — trocar o id = trocar de conta.

## Como explorar
```bash
git checkout 4-login-sem-jwt
npm run dev
```
No console do navegador (logado como Ana), vire **admin** (id 1):
```js
const u = JSON.parse(localStorage.vibe_user); u.id = 1; localStorage.vibe_user = JSON.stringify(u);
location.reload();
```
Ou direto na API, sem nem logar:
```bash
curl -s localhost:3001/api/faturas -H 'X-Requested-With: VibeCRM' -H 'x-user-id: 3'   # dados do Bruno
curl -s localhost:3001/api/admin/usuarios -H 'X-Requested-With: VibeCRM' -H 'x-user-id: 1'  # como admin
```

## Correção (`4-login-sem-jwt-correcao`)
- Sessão com **JWT assinado** pelo servidor (`HS256`), devolvido no login.
- Cada request manda `Authorization: Bearer <token>`; o backend **verifica a assinatura**
  e carrega o usuário pelo `sub` do token — não por um header que o cliente escolhe.
- O `id`/`role` não são mais confiáveis vindos do cliente.
