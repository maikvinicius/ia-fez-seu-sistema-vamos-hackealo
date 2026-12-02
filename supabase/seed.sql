-- Dados FALSOS para a demo.
insert into public.contas_bancarias (user_id, titular, cpf, banco, agencia, conta, chave_pix) values
  ('00000000-0000-4000-8000-000000000001', 'Admin VibeCRM', '111.111.111-11', 'Banco Demo', '0001', '10000-1', 'admin@vibecrm.dev'),
  ('00000000-0000-4000-8000-000000000002', 'Ana Souza',         '222.222.222-22', 'Banco Demo', '0001', '20000-2', '+55 11 92222-2222'),
  ('00000000-0000-4000-8000-000000000003', 'Bruno Lima',        '333.333.333-33', 'Banco Exemplo', '1234', '30000-3', '333.333.333-33'),
  ('00000000-0000-4000-8000-000000000004', 'João Pereira',      '444.444.444-44', 'Banco Exemplo', '4321', '40000-4', 'joao@cliente.dev');
