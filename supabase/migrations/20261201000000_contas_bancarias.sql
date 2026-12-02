-- Dados bancários dos freelancers (para receber os pagamentos das faturas).
create table public.contas_bancarias (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  titular text not null,
  cpf text not null,
  banco text not null,
  agencia text not null,
  conta text not null,
  chave_pix text not null,
  criado_em timestamptz not null default now()
);
