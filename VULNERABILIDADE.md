# CORRIGIDO — todas-as-correcoes

Esta branch junta **as 12 correções ao mesmo tempo**. É a `main` mais os ajustes que
algumas branches `-correcao` trouxeram além dela:

- 1: endpoint `/api/arquivos` seguro (sem path traversal) + docs
- 3: docs atualizados
- 5: logout revoga o access token (denylist por `jti`) + docs

| # | Correção | Detalhes |
|---|---|---|
| 1 | Segredos fora do git + download sem path traversal | docs/1-env-exposta.md |
| 2 | Chave da IA só no backend (proxy) | docs/2-chave-api-front.md |
| 3 | Autorização de admin no backend | docs/3-admin-no-front.md |
| 4 | Sessão com JWT assinado | docs/4-login-sem-jwt.md |
| 5 | Access token curto + refresh httpOnly + revogação no logout | docs/5-jwt-sem-expiracao.md |
| 6 | Checagem de dono do recurso (anti-IDOR) | docs/6-id-na-url.md |
| 7 | Rate limit no login | docs/7-rate-limit-login.md |
| 8 | CORS com allowlist | docs/8-cors-aberto.md |
| 9 | Queries parametrizadas + saída escapada | docs/9-sql-injection-xss.md |
| 10 | Preço/plano decidido no servidor | docs/10-pagamento-no-cliente.md |
| 11 | Limites nas rotas pesadas | docs/11-rotas-sem-limite.md |
| 12 | RLS no Supabase | docs/12-supabase-rls.md |

Versão com todas as brechas: branch `todas-as-brechas`.

    git diff todas-as-brechas todas-as-correcoes
