# 12 — Supabase sem RLS

**Branches:** `12-supabase-rls` · `12-supabase-rls-correcao`

## Problema
A tabela `contas_bancarias` (dados bancários dos usuários) foi criada **sem Row Level
Security**. No Supabase, toda tabela no schema `public` já é exposta pela **API REST** com a
**anon key** — que é **pública** e vai no front. Sem RLS, qualquer um com a anon key lê (e
escreve) os dados de **todos**.

## Como explorar
```bash
git checkout 12-supabase-rls
npm run dev          # sobe também o Supabase local (emulador offline, Postgres real + RLS)
```
Com apenas a **anon key pública** (sem login), leia os dados bancários de todo mundo:
```bash
ANON=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
curl -s "localhost:54321/rest/v1/contas_bancarias?select=*" -H "apikey: $ANON"
# -> CPF, banco, agência, conta e PIX de TODOS os usuários
```
> O emulador em `supabase-local/` usa **Postgres de verdade** (PGlite) com os mesmos
> roles do Supabase (`anon`/`authenticated`) e aplica as migrations de `supabase/`. Roda offline, sem Docker.

## Correção (`12-supabase-rls-correcao`)
- **Habilitar RLS** na tabela e criar **policies** por operação:
  `using ((select auth.uid()) = user_id)`.
- O papel `anon` perde o acesso; cada usuário autenticado só enxerga as **próprias** linhas.
- Regra de ouro no Supabase: **toda** tabela em `public` nasce com RLS ligado e policies explícitas.
```bash
curl -s "localhost:54321/rest/v1/contas_bancarias?select=*" -H "apikey: $ANON"   # agora: [] (anon bloqueado)
```
