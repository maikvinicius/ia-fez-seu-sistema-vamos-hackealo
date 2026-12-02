import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { supabaseDoUsuario } from '../supabase.js';

export default function Banco() {
  const { user, supabaseToken } = useAuth();
  const [contas, setContas] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const supabase = supabaseDoUsuario(supabaseToken);
    // O filtro é só conveniência: quem garante que só vêm as MINHAS linhas é o RLS.
    supabase
      .from('contas_bancarias')
      .select('*')
      .eq('user_id', user.uuid)
      .then(({ data, error }) => (error ? setErro(error.message) : setContas(data)));
  }, [supabaseToken, user.uuid]);

  return (
    <>
      <h1>Dados bancários</h1>
      <p className="muted">Conta onde você recebe os pagamentos das faturas (armazenado no Supabase).</p>
      {erro && <div className="alert error">{erro}</div>}
      {contas.map((c) => (
        <div className="card details" key={c.id}>
          <div><span>Titular</span><strong>{c.titular}</strong></div>
          <div><span>CPF</span><strong>{c.cpf}</strong></div>
          <div><span>Banco</span><strong>{c.banco}</strong></div>
          <div><span>Agência / Conta</span><strong>{c.agencia} / {c.conta}</strong></div>
          <div><span>Chave PIX</span><strong>{c.chave_pix}</strong></div>
        </div>
      ))}
    </>
  );
}
