# 5 — JWT sem expiração nem refresh

**Branches:** `5-jwt-sem-expiracao` · `5-jwt-sem-expiracao-correcao`

## Problema
Agora tem JWT — mas assinado **sem `exp`** (não expira) e **sem refresh token**. O token é
guardado no `localStorage` (qualquer JS, inclusive XSS, lê). Se vazar uma vez, funciona
**para sempre**, e não dá para revogar sem trocar o segredo de todos os usuários.

## Como explorar
```bash
git checkout 5-jwt-sem-expiracao
npm run dev
```
Logue, abra o console e copie o token:
```js
copy(localStorage.vibe_token)   // cole em https://jwt.io
```
No **jwt.io**, repare que **não existe o campo `exp`**. Esse token, roubado via XSS ou
de um backup/log, autentica o atacante indefinidamente.

## Correção (`5-jwt-sem-expiracao-correcao`)
- **Access token curto** (ex.: 15 min, com `exp`).
- **Refresh token** em cookie **httpOnly** (fora do alcance do JS/XSS), com **rotação**:
  cada uso invalida o anterior; reuso detectado revoga a sessão.
- Access token fica **em memória** no front, não no localStorage.
- **Logout mata o token**: além de revogar o refresh e limpar o cookie, o `jti` do
  access token entra numa lista de revogados; o `requireAuth` recusa (401) qualquer
  reuso daquele JWT depois do "Sair", mesmo dentro da validade.
