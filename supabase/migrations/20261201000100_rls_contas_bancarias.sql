-- CORREÇÃO: Row Level Security. Cada usuário só enxerga/edita as próprias linhas.
alter table public.contas_bancarias enable row level security;

-- Visitante sem login (role anon) não tem nenhum acesso à tabela
revoke all on public.contas_bancarias from anon;

create policy "dono le a propria conta"
  on public.contas_bancarias for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "dono cria a propria conta"
  on public.contas_bancarias for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "dono altera a propria conta"
  on public.contas_bancarias for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "dono remove a propria conta"
  on public.contas_bancarias for delete
  to authenticated
  using ((select auth.uid()) = user_id);
