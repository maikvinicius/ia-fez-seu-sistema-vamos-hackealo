import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Clientes() {
  const [busca, setBusca] = useState('');
  const [clientes, setClientes] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/api/clientes?busca=${encodeURIComponent(busca)}`)
        .then((r) => { setClientes(r); setErro(''); })
        .catch((e) => setErro(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [busca]);

  return (
    <>
      <h1>Clientes</h1>
      <input className="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="🔎 Buscar cliente pelo nome…" />
      {erro && <div className="alert error">{erro}</div>}
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>Nome</th><th>E-mail</th><th>CNPJ</th></tr></thead>
          <tbody>
            {clientes.map((c, i) => (
              <tr key={i}><td>{c.id}</td><td>{c.nome}</td><td>{c.email}</td><td>{c.documento}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
