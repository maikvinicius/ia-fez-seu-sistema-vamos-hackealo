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

### Vetor HTTP: ler o `.env` pelo navegador (path traversal)
Não é só o git. A IA criou um endpoint de "baixar arquivo" que monta o caminho
com o nome vindo do usuário **sem sanitizar** (`backend/src/server.js`):

```js
app.get('/api/arquivos', (req, res) => {
  const base = path.join(import.meta.dirname, '..', 'uploads');
  const alvo = path.join(base, String(req.query.file || '')); // aceita ../
  res.type('text/plain').send(fs.readFileSync(alvo, 'utf8'));
});
```

No navegador:
```
legítimo:  http://localhost:3001/api/arquivos?file=leia-me.txt
ataque:   http://localhost:3001/api/arquivos?file=../.env   # despeja o .env
```
Dá pra subir mais (`../../.env`, `/etc/passwd` etc.) — lê qualquer arquivo que o processo enxerga.

## Correção (`1-env-exposta-correcao`)
- `.env` entra no `.gitignore` e é **removido do versionamento**.
- No repositório fica só o `.env.example` com **valores falsos**.
- Segredos reais vêm do cofre/variáveis do provedor (Vercel, Railway, AWS Secrets...).
- Se já vazou: **rotacione** todos os segredos e limpe o histórico (`git filter-repo`).
- **Path traversal:** nunca monte caminho com input do usuário. Use allowlist de
  nomes ou `path.basename()`, e confirme que o caminho resolvido ainda está dentro
  de `uploads/` (`resolvido.startsWith(baseResolvida)`) antes de ler.

```bash
git diff 1-env-exposta 1-env-exposta-correcao
```
