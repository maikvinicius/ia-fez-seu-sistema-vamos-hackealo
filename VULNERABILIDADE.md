# VULNERAVEL — todas-as-brechas

Esta branch junta **as 12 vulnerabilidades ao mesmo tempo**, para explorar tudo
numa única execução do app (sem trocar de branch no meio da palestra).

| # | Vulnerabilidade | Detalhes |
|---|---|---|
| 1 | `.env` commitado + path traversal em `/api/arquivos` | docs/1-env-exposta.md |
| 2 | Chave da API de IA no front | docs/2-chave-api-front.md |
| 3 | Rota de admin protegida só no front | docs/3-admin-no-front.md |
| 4 | Login sem JWT (servidor confia no header `x-user-id`) | docs/4-login-sem-jwt.md |
| 5 | JWT sem expiração, guardado no localStorage | docs/5-jwt-sem-expiracao.md |
| 6 | ID na URL sem checar dono (IDOR) | docs/6-id-na-url.md |
| 7 | Login sem rate limit (força bruta) | docs/7-rate-limit-login.md |
| 8 | CORS aberto com credenciais | docs/8-cors-aberto.md |
| 9 | SQL injection + XSS | docs/9-sql-injection-xss.md |
| 10 | Pagamento/plano decidido no cliente | docs/10-pagamento-no-cliente.md |
| 11 | Rotas sem limite (flood/custo) | docs/11-rotas-sem-limite.md |
| 12 | Supabase sem RLS | docs/12-supabase-rls.md |

Os comandos de exploração de cada doc funcionam aqui também.

**Observação sobre 4 e 5:** as duas mexem na autenticação. Aqui o backend confia no
header `x-user-id` quando ele vem (4) e, sem ele, aceita o JWT sem `exp` guardado no
localStorage (5). O `/api/auth/refresh` com cookie continua existindo para o demo de
CORS (8) funcionar.

Versão com todas as correções: branch `todas-as-correcoes` (ou `main`).

    git diff todas-as-brechas todas-as-correcoes
