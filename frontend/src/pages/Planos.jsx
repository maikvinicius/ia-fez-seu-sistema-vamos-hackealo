import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { brl } from '../util.js';

export default function Planos() {
  const { user, recarregarUsuario } = useAuth();
  const [planos, setPlanos] = useState({});
  const [escolhido, setEscolhido] = useState(null);
  const [cartao, setCartao] = useState({ numero: '4242 4242 4242 4242', validade: '12/30', cvv: '123' });
  const [msg, setMsg] = useState(null);
  const [pagando, setPagando] = useState(false);

  useEffect(() => {
    api('/api/assinatura/planos').then(setPlanos);
  }, []);

  async function pagar(e) {
    e.preventDefault();
    setPagando(true);
    setMsg(null);
    try {
      // ⚠️ VULNERABILIDADE: o front manda o preço do plano e o backend confia nele.
      const valor = planos[escolhido]?.preco;
      const r = await api('/api/assinatura/checkout', { method: 'POST', body: { plano: escolhido, valor, cartao } });
      setMsg({ tipo: 'ok', texto: `Plano ${r.plano} ativado! Cobrado: ${brl(r.valorCobrado)}` });
      setEscolhido(null);
      recarregarUsuario();
    } catch (err) {
      setMsg({ tipo: 'error', texto: err.message });
    } finally {
      setPagando(false);
    }
  }

  return (
    <>
      <h1>Planos</h1>
      {msg && <div className={`alert ${msg.tipo}`}>{msg.texto}</div>}
      <div className="plans">
        {Object.entries(planos).map(([id, p]) => (
          <div key={id} className={`card plan ${user.plano === id ? 'current' : ''}`}>
            <h3>{p.nome}</h3>
            <div className="price">{brl(p.preco)}<small>/mês</small></div>
            <ul>{p.recursos.map((r) => <li key={r}>{r}</li>)}</ul>
            {user.plano === id ? (
              <span className="badge">Seu plano</span>
            ) : id !== 'free' ? (
              <button onClick={() => setEscolhido(id)}>Assinar</button>
            ) : null}
          </div>
        ))}
      </div>
      {escolhido && (
        <form className="card grid-form" onSubmit={pagar}>
          <h3 className="span3">Pagamento: {planos[escolhido].nome} — {brl(planos[escolhido].preco)}</h3>
          <label>Número do cartão<input value={cartao.numero} onChange={(e) => setCartao({ ...cartao, numero: e.target.value })} /></label>
          <label>Validade<input value={cartao.validade} onChange={(e) => setCartao({ ...cartao, validade: e.target.value })} /></label>
          <label>CVV<input value={cartao.cvv} onChange={(e) => setCartao({ ...cartao, cvv: e.target.value })} /></label>
          <button disabled={pagando}>{pagando ? 'Processando…' : `Pagar ${brl(planos[escolhido].preco)}`}</button>
        </form>
      )}
    </>
  );
}
