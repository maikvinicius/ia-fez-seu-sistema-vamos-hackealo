import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { brl } from '../util.js';

export default function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [metricas, setMetricas] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    // Mesmo que alguém force a tela, o BACKEND responde 403 para não-admins.
    Promise.all([api('/api/admin/usuarios'), api('/api/admin/metricas')])
      .then(([u, m]) => { setUsuarios(u); setMetricas(m); })
      .catch((e) => setErro(e.message));
  }, []);

  if (erro) return <div className="alert error">⛔ {erro}</div>;
  if (!metricas) return <div className="loading">Carregando…</div>;

  return (
    <>
      <h1>Painel admin</h1>
      <div className="stats">
        <div className="stat"><span>Usuários</span><strong>{metricas.usuarios}</strong></div>
        <div className="stat"><span>Faturamento dos clientes</span><strong>{brl(metricas.faturamento)}</strong></div>
        <div className="stat"><span>Receita de planos</span><strong>{brl(metricas.receitaPlanos)}</strong></div>
      </div>
      <h2>Usuários</h2>
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>Nome</th><th>E-mail</th><th>Role</th><th>Plano</th></tr></thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}><td>{u.id}</td><td>{u.nome}</td><td>{u.email}</td><td>{u.role}</td><td>{u.plano}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Pagamentos de planos</h2>
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>Usuário</th><th>Plano</th><th>Valor</th><th>Status</th><th>Data</th></tr></thead>
          <tbody>
            {metricas.pagamentos.map((p) => (
              <tr key={p.id}><td>{p.id}</td><td>{p.email}</td><td>{p.plano}</td><td>{brl(p.valor)}</td><td>{p.status}</td><td>{p.criado_em}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
