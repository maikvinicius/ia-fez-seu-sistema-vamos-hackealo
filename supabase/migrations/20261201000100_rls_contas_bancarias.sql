-- ⚠️ VULNERABILIDADE: Row Level Security NÃO foi habilitado nesta tabela.
-- No Supabase, toda tabela no schema public já é exposta pela API REST com a anon key
-- (que é pública, vai no front). Sem RLS, qualquer um lê/escreve TUDO.
--
-- "Depois a gente liga o RLS" — e esse depois nunca chega.
-- (deixado desabilitado de propósito para a demo)

-- alter table public.contas_bancarias enable row level security;
-- create policy ... (nenhuma policy criada)
