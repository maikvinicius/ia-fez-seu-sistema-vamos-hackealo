import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { brl } from '../util.js';
import AssistenteIA from '../components/AssistenteIA.jsx';

export default function Faturas() {
  const [faturas, setFaturas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ cliente_id: '', descricao: '', valor: '', vencimento: '' });
  const [erro, setErro] = useState('');

  const carregar = () => api('/api/faturas').then(setFaturas).catch((e) => setErro(e.message));
  useEffect(() => {
    carregar();
    api('/api/clientes').then(setClientes).catch(() => {});
  }, []);

  async function criar(e) {
    e.preventDefault();
    setErro('');
    try {
      await api('/api/faturas', { method: 'POST', body: form });
      setForm({ cliente_id: '', descricao: '', valor: '', vencimento: '' });
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  const total = faturas.reduce((s, f) => s + f.valor, 0);
  const abertas = faturas.filter((f) => f.status !== 'paga').reduce((s, f) => s + f.valor, 0);

  return (
    <>
      <h1>Faturas</h1>
      <div className="stats">
        <div className="stat"><span>Total emitido</span><strong>{brl(total)}</strong></div>
        <div className="stat"><span>A receber</span><strong>{brl(abertas)}</strong></div>
        <div className="stat"><span>Faturas</span><strong>{faturas.length}</strong></div>
      </div>
      {erro && <div className="alert error">{erro}</div>}
      <div className="card">
        <table>
          <thead>
            <tr><th>#</th><th>Cliente</th><th>Descrição</th><th>Valor</th><th>Status</th><th>Vencimento</th></tr>
          </thead>
          <tbody>
            {faturas.map((f) => (
              <tr key={f.id}>
                <td><Link to={`/faturas/${f.id}`}>#{f.id}</Link></td>
                <td>{f.cliente_nome || '—'}</td>
                <td><Link to={`/faturas/${f.id}`}>{f.descricao}</Link></td>
                <td>{brl(f.valor)}</td>
                <td><span className={`status ${f.status}`}>{f.status}</span></td>
                <td>{f.vencimento}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Nova fatura</h2>
      <form className="card grid-form" onSubmit={criar}>
        <label>
          Cliente
          <select value={form.cliente_id} onChange={(e) => setForm({ ...form, cliente_id: e.target.value })}>
            <option value="">—</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>
        <label className="span2">
          Descrição
          <div className="row">
            <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Ex.: landing page" />
            <AssistenteIA texto={form.descricao} onSugestao={(t) => setForm((f) => ({ ...f, descricao: t }))} />
          </div>
        </label>
        <label>
          Valor (R$)
          <input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} />
        </label>
        <label>
          Vencimento
          <input type="date" value={form.vencimento} onChange={(e) => setForm({ ...form, vencimento: e.target.value })} />
        </label>
        <button>Emitir fatura</button>
      </form>
    </>
  );
}
