# VibeCRM — "A IA fez seu sistema. Agora vamos hackeá-lo"

Projeto de demonstração da palestra de **Maik Vinicius** no **DevFest 2026** (35 min).

**VibeCRM** é um SaaS fictício de CRM/faturas para freelancers, do tipo que sai pronto de
uma sessão de *vibe coding* com IA: bonito, funcional... e cheio de buracos de segurança.

A branch **`main`** contém a versão **segura** (referência/correção geral). Cada
vulnerabilidade vive em uma branch própria, com a **correção** em uma branch `-correcao`.
Na palestra basta um `git checkout` para mostrar o problema e a correção, lado a lado.

```
Stack:  Front React + Vite   |   Back Node.js + Express   |   Banco Supabase (Postgres + RLS)
```

> ⚠️ **Tudo aqui é propositalmente vulnerável e usa segredos FALSOS.** É material
> educativo para rodar **100% local** (localhost). Nunca suba para produção.

---

## Como rodar

Pré-requisitos: **Node.js 22+** (usa `node:sqlite` e `process.loadEnvFile`, nativos). Não precisa de Docker.

```bash
npm run setup   # instala root + backend + frontend + supabase-local
npm run dev     # sobe os 3 serviços juntos
```

| Serviço | URL | O que é |
|---|---|---|
| Frontend (React) | http://localhost:5173 | A aplicação VibeCRM |
| Backend (API) | http://localhost:3001 | API Express |
| Supabase local | http://localhost:54321 | Emulador offline do Supabase/PostgREST com **Postgres real + RLS** (sem Docker) |

Para as demos de CORS/XSS, em outro terminal:

```bash
npm run attacker   # "site de terceiro" em http://localhost:6666
```

### Usuários de teste (senhas falsas)

| E-mail | Senha | Papel |
|---|---|---|
| `admin@cliente.dev`… veja `backend/src/db.js` | — | admin |
| `ana@cliente.dev` | `Ana@2026!` | usuário (free) |
| `bruno@cliente.dev` | `Bruno@2026!` | usuário (pro) |
| `joao@cliente.dev` | `dragon2024` | usuário (senha fraca, p/ brute force) |
| `admin@vibecrm.dev` | `Admin@2026!` | admin |

O banco do backend é **em memória**: cada restart recria os dados. Troca de branch com
`npm run dev` ativo reinicia sozinho (`node --watch`).

---

## As 12 vulnerabilidades (24 branches)

Cada linha: **problema** → **correção**. Branch vulnerável e `...-correcao`.
Detalhes e passo a passo de exploração (curl / Burp Suite) estão em `VULNERABILIDADE.md`
dentro de cada branch, e em [`docs/`](docs/).

| # | Branch | Problema | Correção |
|---|---|---|---|
| 1 | `1-env-exposta` | `.env` com segredos commitado no git **+** endpoint de download com path traversal (`/api/arquivos?file=../.env`) despeja o `.env` por HTTP | `.env` no `.gitignore` e segredos via cofre; download sanitizado (`path.basename` + caminho confinado em `uploads/`) |
| 2 | `2-chave-api-front` | Chave do provedor de IA embutida no front (vai no bundle) | Front chama o backend; a chave fica só no servidor |
| 3 | `3-admin-no-front` | Painel admin liberado por um `if` no front; back confia no cliente | Autorização no **backend** (`requireAdmin`), role vem do banco |
| 4 | `4-login-sem-jwt` | Login só retorna "sucesso" e salva `logado=true` no localStorage | Sessão com JWT assinado, validado no backend |
| 5 | `5-jwt-sem-expiracao` | JWT sem expiração/refresh — token vale pra sempre | Access token curto + refresh token httpOnly com rotação |
| 6 | `6-id-na-url` | Troca o ID na URL e lê fatura de outro (IDOR); back não valida dono | Checagem de propriedade no backend (404 se não é seu) |
| 7 | `7-rate-limit-login` | Login sem limite → força bruta | Máx. 3 tentativas / 15 min por e-mail+IP (back) + trava no front |
| 8 | `8-cors-aberto` | CORS reflete qualquer origem com credenciais | Allowlist de origens + `credentials` controlado |
| 9 | `9-sql-injection-xss` | Busca monta SQL por concatenação; comentário renderizado como HTML | Query parametrizada + React escapando o conteúdo |
| 10 | `10-pagamento-no-cliente` | Preço/plano vêm do cliente → paga R$ 0,01 e vira Pro | Preço é do servidor; só libera se o gateway confirmar o valor cheio |
| 11 | `11-rotas-sem-limite` | Rota de relatório cara, sem limite → derruba a API | Rate limit + teto de concorrência + cache + entrada validada |
| 12 | `12-supabase-rls` | Tabela do Supabase sem RLS → `anon` lê dados de todos | RLS ligado; policies `auth.uid() = user_id` |

### Listar e abrir as branches

```bash
git branch                 # lista todas
git checkout 6-id-na-url            # mostra o problema
git checkout 6-id-na-url-correcao   # mostra a correção
git diff 6-id-na-url 6-id-na-url-correcao   # vê exatamente o que mudou
```

---

## Estrutura

```
backend/            API Express (Node 22, ESM, banco em memória via node:sqlite)
  src/routes/       auth, faturas, clientes, assinatura, relatorios, ia, admin
  src/middleware/   auth (JWT), rateLimit
  scripts/          brute-force.js, flood-report.js (demos de ataque)
frontend/           React + Vite
  src/pages/        Login, Faturas, FaturaDetalhe, Clientes, Relatorios, Planos, Banco, Admin
supabase/           migrations/ + seed.sql (tabela contas_bancarias + RLS)
supabase-local/     emulador offline do Supabase (Postgres real via PGlite) p/ demo de RLS
attacker/           "site de terceiro" p/ demos de CORS e XSS (localhost:6666)
docs/               resumo de cada vulnerabilidade (fonte dos slides)
```

🤖 Projeto gerado com [Claude Code](https://claude.com/claude-code) para a palestra de Maik no DevFest 2026.
