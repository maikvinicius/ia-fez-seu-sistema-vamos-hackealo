# 1 — ENV exposta

**Branches:** `1-env-exposta` · `1-env-exposta-correcao`

## Problema
O arquivo `.env`, com segredos de produção (segredo do JWT, chave do provedor de IA,
string de conexão do banco), foi **commitado no git**. Qualquer pessoa com acesso ao
repositório — ou ao histórico — lê tudo. A IA "só criou um .env pra funcionar" e ele foi parar no commit.

## Como explorar
```bash
git checkout 1-env-exposta
cat backend/.env                 # segredos à mostra
git log -p -- backend/.env       # e continuam no histórico, mesmo se apagar depois
```
Com o `JWT_SECRET` em mãos, um atacante **forja tokens** de qualquer usuário (inclusive admin).

## Correção (`1-env-exposta-correcao`)
- `.env` entra no `.gitignore` e é **removido do versionamento**.
- No repositório fica só o `.env.example` com **valores falsos**.
- Segredos reais vêm do cofre/variáveis do provedor (Vercel, Railway, AWS Secrets...).
- Se já vazou: **rotacione** todos os segredos e limpe o histórico (`git filter-repo`).

```bash
git diff 1-env-exposta 1-env-exposta-correcao
```
